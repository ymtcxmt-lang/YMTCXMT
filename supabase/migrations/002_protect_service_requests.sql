-- Fix: users could set held_tokens on their own request and get free tokens on release.
-- Run in Supabase Dashboard -> SQL Editor. Safe to run more than once.

create or replace function public.protect_request_sensitive_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    if (to_jsonb(new) - array['status','resolution_note','updated_at'])
       is distinct from (to_jsonb(old) - array['status','resolution_note','updated_at']) then
      raise exception 'Forbidden: only status can be changed';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_request_fields on public.service_requests;
create trigger trg_protect_request_fields
  before update on public.service_requests
  for each row execute function public.protect_request_sensitive_fields();

-- Check 1: tampered requests (should return no rows)
select id, user_id, status, held_tokens
from public.service_requests
where held_tokens > 0 and status not in ('accepted', 'in_progress');

-- Check 2: refunds with no matching hold (should return no rows)
select r.* from public.token_ledger r
where r.entry_type = 'refund'
  and not exists (
    select 1 from public.token_ledger h
    where h.entry_type = 'hold'
      and h.reference_id = r.reference_id
      and h.user_id = r.user_id
      and -h.amount = r.amount
  );
