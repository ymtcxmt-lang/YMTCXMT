-- ============================================================================
-- YMT C XMT Platform — Complete Schema, RLS, Triggers, RPCs & Storage Buckets
-- Run this entire file in Supabase Dashboard → SQL Editor → Run
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null,
  country text not null default '',
  country_code text not null default '',
  mobile text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  token_balance integer not null default 0 check (token_balance >= 0),
  held_tokens integer not null default 0 check (held_tokens >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_email on public.profiles (lower(email));
create index if not exists idx_profiles_role on public.profiles (role);

-- Helper: check if caller is an admin (security definer avoids RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Trigger: auto-create profile on Supabase Auth signup (ALWAYS role='user')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, country, country_code, mobile, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'country', ''),
    coalesce(new.raw_user_meta_data ->> 'country_code', ''),
    coalesce(new.raw_user_meta_data ->> 'mobile', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: block non-admin direct updates to role, token_balance, held_tokens
create or replace function public.protect_profile_sensitive_fields()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if new.role is distinct from old.role
       or new.token_balance is distinct from old.token_balance
       or new.held_tokens is distinct from old.held_tokens then
      raise exception 'Forbidden: cannot modify role or token balances directly';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_fields on public.profiles;
create trigger trg_protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_sensitive_fields();

-- ----------------------------------------------------------------------------
-- 2. TOKEN PACKS
-- ----------------------------------------------------------------------------
create table if not exists public.token_packs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  tokens integer not null check (tokens > 0),
  price_usd numeric(10, 2) not null check (price_usd > 0),
  price_inr numeric(10, 2) check (price_inr is null or price_inr > 0),
  price_inr_label text not null default '[INR_PRICE]',
  description text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. PAYMENT SETTINGS (Editable placeholders per region)
-- ----------------------------------------------------------------------------
create table if not exists public.payment_settings (
  id uuid primary key default gen_random_uuid(),
  region text unique not null check (region in ('IN', 'GLOBAL')),
  upi_id text not null default '',
  bank_account_name text not null default '',
  bank_account_number text not null default '',
  bank_ifsc_swift text not null default '',
  paypal_email text not null default '',
  instructions text not null default '',
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. PAYMENT REQUESTS (Unique normalized Transaction ID / UTR)
-- ----------------------------------------------------------------------------
create table if not exists public.payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  pack_id uuid references public.token_packs(id) on delete set null,
  currency text not null check (currency in ('INR', 'USD')),
  amount_paid numeric(10, 2) not null check (amount_paid > 0),
  tx_id_raw text not null,
  tx_id_normalized text unique not null,
  screenshot_path text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  approved_tokens integer check (approved_tokens is null or approved_tokens > 0),
  reject_reason text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_requests_user on public.payment_requests (user_id, created_at desc);
create index if not exists idx_payment_requests_status on public.payment_requests (status, created_at asc);

create or replace function public.normalize_payment_tx_id()
returns trigger
language plpgsql
as $$
begin
  new.tx_id_raw := btrim(new.tx_id_raw);
  new.tx_id_normalized := lower(regexp_replace(new.tx_id_raw, '\s+', '', 'g'));
  if length(new.tx_id_normalized) < 4 then
    raise exception 'Invalid transaction ID';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_normalize_tx_id on public.payment_requests;
create trigger trg_normalize_tx_id
  before insert or update of tx_id_raw on public.payment_requests
  for each row execute function public.normalize_payment_tx_id();

-- ----------------------------------------------------------------------------
-- 5. TOKEN LEDGER (Immutable Audit Trail)
-- ----------------------------------------------------------------------------
create table if not exists public.token_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null,
  entry_type text not null check (entry_type in (
    'purchase', 'hold', 'release', 'deduct', 'admin_add', 'admin_deduct', 'refund'
  )),
  reason text not null,
  reference_type text,
  reference_id uuid,
  admin_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_token_ledger_user on public.token_ledger (user_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 6. SERVICES CATALOG
-- ----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null default 'General',
  summary text not null default '',
  description_html text not null default '',
  cover_url text not null default '/assets/cpu-blue.jpg',
  token_note text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  seo_title text not null default '',
  seo_description text not null default '',
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. REPAIR CENTERS
-- ----------------------------------------------------------------------------
create table if not exists public.repair_centers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null,
  city text not null,
  pin_code text not null default '',
  address text not null default '',
  phone text not null default '',
  specialty text not null default '',
  maps_url text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_repair_centers_loc on public.repair_centers (lower(country), lower(city), lower(pin_code));

-- ----------------------------------------------------------------------------
-- 8. SERVICE REQUESTS
-- ----------------------------------------------------------------------------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  product_topic text not null default '',
  title text not null,
  description text not null,
  country text not null default '',
  city text not null default '',
  pin_code text not null default '',
  attachment_path text,
  status text not null default 'submitted' check (status in (
    'submitted', 'hardware_referred', 'quoted', 'accepted',
    'in_progress', 'completed', 'cancelled', 'rejected'
  )),
  quoted_tokens integer check (quoted_tokens is null or quoted_tokens > 0),
  held_tokens integer not null default 0 check (held_tokens >= 0),
  repair_center_id uuid references public.repair_centers(id) on delete set null,
  resolution_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_service_requests_user on public.service_requests (user_id, created_at desc);
create index if not exists idx_service_requests_status on public.service_requests (status, created_at asc);

-- ----------------------------------------------------------------------------
-- 9. REQUEST MESSAGES
-- ----------------------------------------------------------------------------
create table if not exists public.request_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  attachment_path text,
  created_at timestamptz not null default now()
);

create index if not exists idx_request_messages_req on public.request_messages (request_id, created_at asc);

-- ----------------------------------------------------------------------------
-- 10. NEWSROOM POSTS
-- ----------------------------------------------------------------------------
create table if not exists public.newsroom_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null default 'Press Release',
  excerpt text not null default '',
  content_html text not null default '',
  cover_url text not null default '/assets/news-hero.jpg',
  read_time text not null default '3 min read',
  featured boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  seo_title text not null default '',
  seo_description text not null default '',
  author_id uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_newsroom_posts_status on public.newsroom_posts (status, published_at desc);

-- ----------------------------------------------------------------------------
-- 11. CONTACT MESSAGES
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  country text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ATOMIC SERVER-SIDE RPC FUNCTIONS (Tamper-Proof Balance & Double-Click Safe)
-- ============================================================================

-- 1. Approve payment (locks row, prevents double-approval!)
create or replace function public.approve_payment(
  p_payment_id uuid,
  p_tokens integer
)
returns public.payment_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
  v_pay public.payment_requests;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin access required';
  end if;
  if p_tokens is null or p_tokens <= 0 then
    raise exception 'Tokens must be a positive whole number';
  end if;

  select * into v_pay
  from public.payment_requests
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'Payment request not found';
  end if;
  if v_pay.status <> 'pending' then
    raise exception 'Payment has already been %', v_pay.status;
  end if;

  update public.payment_requests
  set status = 'approved',
      approved_tokens = p_tokens,
      reviewed_by = v_admin,
      reviewed_at = now()
  where id = p_payment_id
  returning * into v_pay;

  update public.profiles
  set token_balance = token_balance + p_tokens,
      updated_at = now()
  where id = v_pay.user_id;

  insert into public.token_ledger (user_id, amount, entry_type, reason, reference_type, reference_id, admin_id)
  values (
    v_pay.user_id,
    p_tokens,
    'purchase',
    format('Payment approved (%s %s, TX: %s)', v_pay.amount_paid, v_pay.currency, v_pay.tx_id_raw),
    'payment_request',
    v_pay.id,
    v_admin
  );

  return v_pay;
end;
$$;

-- 2. Reject payment (reason required)
create or replace function public.reject_payment(
  p_payment_id uuid,
  p_reason text
)
returns public.payment_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
  v_pay public.payment_requests;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin access required';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'Rejection reason is required';
  end if;

  select * into v_pay
  from public.payment_requests
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'Payment request not found';
  end if;
  if v_pay.status <> 'pending' then
    raise exception 'Payment has already been %', v_pay.status;
  end if;

  update public.payment_requests
  set status = 'rejected',
      reject_reason = btrim(p_reason),
      reviewed_by = v_admin,
      reviewed_at = now()
  where id = p_payment_id
  returning * into v_pay;

  return v_pay;
end;
$$;

-- 3. Admin manual token adjustment (reason required, balance >= 0)
create or replace function public.admin_adjust_tokens(
  p_user_id uuid,
  p_delta integer,
  p_reason text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
  v_prof public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin access required';
  end if;
  if p_delta is null or p_delta = 0 then
    raise exception 'Token adjustment cannot be zero';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 3 then
    raise exception 'A clear reason is required';
  end if;

  select * into v_prof
  from public.profiles
  where id = p_user_id
  for update;

  if not found then
    raise exception 'User not found';
  end if;
  if v_prof.token_balance + p_delta < 0 then
    raise exception 'Insufficient balance: cannot go below zero';
  end if;

  update public.profiles
  set token_balance = token_balance + p_delta,
      updated_at = now()
  where id = p_user_id
  returning * into v_prof;

  insert into public.token_ledger (user_id, amount, entry_type, reason, reference_type, reference_id, admin_id)
  values (
    p_user_id,
    p_delta,
    case when p_delta > 0 then 'admin_add' else 'admin_deduct' end,
    btrim(p_reason),
    'manual_adjustment',
    p_user_id,
    v_admin
  );

  return v_prof;
end;
$$;

-- 4. User accepts quote → holds tokens atomically
create or replace function public.accept_quote(p_request_id uuid)
returns public.service_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_req public.service_requests;
  v_prof public.profiles;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found or v_req.user_id <> v_uid then
    raise exception 'Service request not found';
  end if;
  if v_req.status <> 'quoted' or v_req.quoted_tokens is null or v_req.quoted_tokens <= 0 then
    raise exception 'Request is not awaiting quote acceptance';
  end if;

  select * into v_prof
  from public.profiles
  where id = v_uid
  for update;

  if v_prof.token_balance < v_req.quoted_tokens then
    raise exception 'Insufficient token balance';
  end if;

  update public.profiles
  set token_balance = token_balance - v_req.quoted_tokens,
      held_tokens = held_tokens + v_req.quoted_tokens,
      updated_at = now()
  where id = v_uid;

  update public.service_requests
  set status = 'accepted',
      held_tokens = v_req.quoted_tokens,
      updated_at = now()
  where id = p_request_id
  returning * into v_req;

  insert into public.token_ledger (user_id, amount, entry_type, reason, reference_type, reference_id)
  values (
    v_uid,
    -v_req.quoted_tokens,
    'hold',
    format('Tokens held for request: %s', v_req.title),
    'service_request',
    v_req.id
  );

  return v_req;
end;
$$;

-- 5. Admin completes request → deducts held tokens
create or replace function public.complete_request(
  p_request_id uuid,
  p_note text default ''
)
returns public.service_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
  v_req public.service_requests;
  v_held integer;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin access required';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found';
  end if;
  if v_req.status not in ('accepted', 'in_progress') then
    raise exception 'Request cannot be completed from status %', v_req.status;
  end if;

  v_held := v_req.held_tokens;
  if v_held > 0 then
    update public.profiles
    set held_tokens = greatest(0, held_tokens - v_held),
        updated_at = now()
    where id = v_req.user_id;

    insert into public.token_ledger (user_id, amount, entry_type, reason, reference_type, reference_id, admin_id)
    values (
      v_req.user_id,
      -v_held,
      'deduct',
      format('Service completed: %s', v_req.title),
      'service_request',
      v_req.id,
      v_admin
    );
  end if;

  update public.service_requests
  set status = 'completed',
      held_tokens = 0,
      resolution_note = coalesce(nullif(btrim(p_note), ''), resolution_note),
      updated_at = now()
  where id = p_request_id
  returning * into v_req;

  return v_req;
end;
$$;

-- 6. Release held tokens on cancel or hardware fault
create or replace function public.release_request_hold(
  p_request_id uuid,
  p_new_status text,
  p_reason text
)
returns public.service_requests
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
  v_req public.service_requests;
  v_held integer;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin access required';
  end if;
  if p_new_status not in ('cancelled', 'hardware_referred', 'rejected') then
    raise exception 'Invalid target status';
  end if;

  select * into v_req
  from public.service_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Service request not found';
  end if;

  v_held := v_req.held_tokens;
  if v_held > 0 then
    update public.profiles
    set token_balance = token_balance + v_held,
        held_tokens = greatest(0, held_tokens - v_held),
        updated_at = now()
    where id = v_req.user_id;

    insert into public.token_ledger (user_id, amount, entry_type, reason, reference_type, reference_id, admin_id)
    values (
      v_req.user_id,
      v_held,
      'refund',
      coalesce(nullif(btrim(p_reason), ''), format('Held tokens returned (%s)', p_new_status)),
      'service_request',
      v_req.id,
      v_admin
    );
  end if;

  update public.service_requests
  set status = p_new_status,
      held_tokens = 0,
      resolution_note = coalesce(nullif(btrim(p_reason), ''), resolution_note),
      updated_at = now()
  where id = p_request_id
  returning * into v_req;

  return v_req;
end;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.token_packs enable row level security;
alter table public.payment_settings enable row level security;
alter table public.payment_requests enable row level security;
alter table public.token_ledger enable row level security;
alter table public.services enable row level security;
alter table public.repair_centers enable row level security;
alter table public.service_requests enable row level security;
alter table public.request_messages enable row level security;
alter table public.newsroom_posts enable row level security;
alter table public.contact_messages enable row level security;

-- profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own_safe" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_admin_update" on public.profiles
  for update using (public.is_admin());

-- token_packs
create policy "token_packs_public_read" on public.token_packs
  for select using (is_active = true or public.is_admin());
create policy "token_packs_admin_all" on public.token_packs
  for all using (public.is_admin()) with check (public.is_admin());

-- payment_settings (readable by authenticated users + admins)
create policy "payment_settings_auth_read" on public.payment_settings
  for select using (auth.uid() is not null or public.is_admin());
create policy "payment_settings_admin_all" on public.payment_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- payment_requests
create policy "payment_requests_select_own_or_admin" on public.payment_requests
  for select using (user_id = auth.uid() or public.is_admin());
create policy "payment_requests_insert_own" on public.payment_requests
  for insert with check (user_id = auth.uid() and status = 'pending');
create policy "payment_requests_admin_update" on public.payment_requests
  for update using (public.is_admin());

-- token_ledger (read own or admin; immutable — writes ONLY via RPC!)
create policy "token_ledger_select_own_or_admin" on public.token_ledger
  for select using (user_id = auth.uid() or public.is_admin());

-- services
create policy "services_public_read" on public.services
  for select using (is_published = true or public.is_admin());
create policy "services_admin_all" on public.services
  for all using (public.is_admin()) with check (public.is_admin());

-- repair_centers
create policy "repair_centers_public_read" on public.repair_centers
  for select using (is_active = true or public.is_admin());
create policy "repair_centers_admin_all" on public.repair_centers
  for all using (public.is_admin()) with check (public.is_admin());

-- service_requests
create policy "service_requests_select_own_or_admin" on public.service_requests
  for select using (user_id = auth.uid() or public.is_admin());
create policy "service_requests_insert_own" on public.service_requests
  for insert with check (user_id = auth.uid() and status = 'submitted' and held_tokens = 0);
create policy "service_requests_update_own_reject" on public.service_requests
  for update using (user_id = auth.uid() and status in ('submitted', 'quoted'))
  with check (user_id = auth.uid() and status in ('submitted', 'cancelled', 'rejected'));
create policy "service_requests_admin_all" on public.service_requests
  for all using (public.is_admin()) with check (public.is_admin());

-- request_messages
create policy "request_messages_select_owner_or_admin" on public.request_messages
  for select using (
    public.is_admin() or exists (
      select 1 from public.service_requests sr
      where sr.id = request_id and sr.user_id = auth.uid()
    )
  );
create policy "request_messages_insert_owner_or_admin" on public.request_messages
  for insert with check (
    sender_id = auth.uid() and (
      public.is_admin() or exists (
        select 1 from public.service_requests sr
        where sr.id = request_id and sr.user_id = auth.uid()
      )
    )
  );

-- newsroom_posts
create policy "newsroom_public_read" on public.newsroom_posts
  for select using (status = 'published' or public.is_admin());
create policy "newsroom_admin_all" on public.newsroom_posts
  for all using (public.is_admin()) with check (public.is_admin());

-- contact_messages
create policy "contact_insert_public" on public.contact_messages
  for insert with check (true);
create policy "contact_admin_read" on public.contact_messages
  for select using (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS & PRIVATE ACCESS POLICIES
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('payment-proofs', 'payment-proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('request-attachments', 'request-attachments', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain']),
  ('public-media', 'public-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Payment proofs: user uploads/reads inside own folder "<uid>/...", admin reads all
create policy "proofs_user_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'payment-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "proofs_owner_or_admin_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

-- Request attachments: owner or admin
create policy "attachments_user_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'request-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "attachments_owner_or_admin_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'request-attachments'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

-- Public media: public read, admin write
create policy "public_media_read" on storage.objects
  for select using (bucket_id = 'public-media');
create policy "public_media_admin_write" on storage.objects
  for insert to authenticated with check (bucket_id = 'public-media' and public.is_admin());
create policy "public_media_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'public-media' and public.is_admin());

-- ============================================================================
-- EXPLICIT LEAST-PRIVILEGE GRANTS (Required on fresh Supabase projects)
-- ============================================================================
grant usage on schema public to anon, authenticated;

grant select on public.token_packs, public.services, public.repair_centers, public.newsroom_posts to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select on public.contact_messages to authenticated;

grant select, update on public.profiles to authenticated;
grant select on public.payment_settings to authenticated;
grant insert, update, delete on public.token_packs, public.payment_settings, public.services, public.repair_centers, public.newsroom_posts to authenticated;
grant select, insert, update on public.payment_requests to authenticated;
grant select on public.token_ledger to authenticated;
grant select, insert, update on public.service_requests to authenticated;
grant select, insert on public.request_messages to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.approve_payment(uuid, integer) to authenticated;
grant execute on function public.reject_payment(uuid, text) to authenticated;
grant execute on function public.admin_adjust_tokens(uuid, integer, text) to authenticated;
grant execute on function public.accept_quote(uuid) to authenticated;
grant execute on function public.complete_request(uuid, text) to authenticated;
grant execute on function public.release_request_hold(uuid, text, text) to authenticated;


-- Enable Supabase Realtime replication for instant live chat updates
-- (Run once in Supabase Dashboard -> SQL Editor if not already enabled)
-- alter publication supabase_realtime add table public.request_messages;
-- alter publication supabase_realtime add table public.service_requests;
