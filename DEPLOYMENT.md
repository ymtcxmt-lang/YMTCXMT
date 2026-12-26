# Deployment Guide — Cloudflare Workers + Supabase (`YMT C XMT`)

This guide deploys your **Next.js App Router + Supabase** platform on **Cloudflare Workers** (via `@opennextjs/cloudflare`) — **no Vercel required**.

---

## 1. Pre-Deployment Checklist (Before Going Live)
1. **Replace business placeholders** in `src/lib/site.ts`:
   - `supportEmail`, `pressEmail`, `phone`, `address`
2. **Update Admin-editable data** via `/admin/content` (or Supabase SQL):
   - India INR pricing & real UPI / Bank details
   - International USD PayPal / Bank details
3. **Verify Supabase Migration & Grants** are applied:
   - `supabase/migrations/001_schema.sql` (includes RLS, atomic RPCs, private storage buckets, and least-privilege `GRANT`s)
   - `supabase/seed.sql` (starter token packs & placeholder payment settings)
4. **Update Policy effective dates & jurisdiction** in:
   - `src/app/terms/page.tsx`
   - `src/app/privacy/page.tsx`
   - `src/app/refund-policy/page.tsx`

---

## 2. Create the First Admin (Single Admin: `ymtcxmt@gmail.com`)
1. Sign up on your deployed site at `/signup` using **`ymtcxmt@gmail.com`** and verify your email.
2. In **Supabase Dashboard → SQL Editor**, run:
   ```sql
   insert into public.profiles (id, full_name, email, country, country_code, mobile, role)
   select
     id,
     coalesce(raw_user_meta_data ->> 'full_name', ''),
     coalesce(email, ''),
     coalesce(raw_user_meta_data ->> 'country', ''),
     coalesce(raw_user_meta_data ->> 'country_code', ''),
     coalesce(raw_user_meta_data ->> 'mobile', ''),
     'user'
   from auth.users
   on conflict (id) do nothing;

   update public.profiles
   set role = case when lower(email) = 'ymtcxmt@gmail.com' then 'admin' else 'user' end
   returning email, role, country, token_balance, held_tokens;
   ```
3. Only `ymtcxmt@gmail.com` will have `role = 'admin'`. All future signups automatically get `role = 'user'`.

---

## 3. Deploy to Cloudflare Workers (`@opennextjs/cloudflare`)

### Option A — Automated CLI Setup (Recommended)
Run these commands in the project root (`f:\persnaol-Project\Kulldeep jangra\Website`):

```bash
npm install @opennextjs/cloudflare@latest
npm install --save-dev wrangler@latest
```

Create `open-next.config.ts` in the project root:
```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
```

> **Note:** `wrangler.jsonc` is already created in this repo with `nodejs_compat`, `.open-next/worker.js`, and `.open-next/assets`.

### Build & Deploy
```bash
npx wrangler login
npx @opennextjs/cloudflare build
npx wrangler deploy
```

### Option B — Cloudflare Dashboard Git Deploy
1. Push this repo to **GitHub** (ensure `.env.local` is gitignored — never commit secrets!).
2. Go to **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**.
3. Build command: `npx @opennextjs/cloudflare build`
4. Deploy command: `npx wrangler deploy`

---

## 4. Environment Variables (Set in Cloudflare Dashboard)
Add these under **Workers & Pages → Your Worker → Settings → Variables and Secrets**:

| Variable | Type | Value |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_NAME` | Text | `YMT C XMT` |
| `NEXT_PUBLIC_SITE_URL` | Text | `https://YOUR-REAL-DOMAIN.com` |
| `NEXT_PUBLIC_SUPABASE_URL` | Text | `https://iskrzcainivshzsgizsj.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Secret/Text | *(your Supabase anon key from `.env.local`)* |
| `RATE_LIMIT_SALT` | Secret | *(generate a strong random string)* |
| `IMAGEKIT_URL_ENDPOINT` | Text | *(ImageKit Dashboard → Developer Options → URL-endpoint)* |
| `IMAGEKIT_PRIVATE_KEY` | Secret | *(ImageKit Dashboard → Developer Options → Private Key)* |

### ImageKit Private Storage Setup (No Card Required — 3 GB Free + 20 GB/mo Bandwidth)
1. Sign up free at **https://imagekit.io** (no credit card required).
2. Go to **Developer Options → API Keys**.
3. Copy **URL-endpoint** (`https://ik.imagekit.io/...`) and **Private Key** (`private_...`) into `.env.local` (for local testing) and **Cloudflare Worker Secrets** (for production).
4. Files are uploaded with `isPrivateFile: true` and delivered only via expiring signed URLs (`ik-t` + `ik-s`, 5 minutes).
5. Old Supabase files continue working automatically alongside new `ik:` files!

> **Never** expose `SUPABASE_SERVICE_ROLE_KEY` in client code or `NEXT_PUBLIC_*` variables.

---

## 5. Supabase Auth URLs (After Custom Domain Is Connected)
Go to **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL:** `https://YOUR-REAL-DOMAIN.com`
- **Redirect URLs:**
  - `https://YOUR-REAL-DOMAIN.com/auth/callback`
  - `http://localhost:3000/auth/callback` *(keep for local testing)*

---

## 6. Post-Deploy QA & Security Checklist
- [ ] `/` loads your exact Products Home Page (transparent `YMT C XMT` header, SSD hero, 6 tabs)
- [ ] `/newsroom` loads preserved layout + published DB posts
- [ ] `/llms.txt`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/favicon.ico` return `200`
- [ ] `/dashboard` and `/admin` redirect guests to `/login`
- [ ] Non-admin account cannot open `/admin` or call `/api/admin/*`
- [ ] Duplicate Transaction ID / UTR (different case/spaces) returns `409`
- [ ] Double-clicking Approve only credits tokens once (`FOR UPDATE` row lock)
- [ ] Accepting a quote with low balance fails cleanly with **Buy Tokens** CTA
- [ ] Payment screenshots load only via signed URLs (never public URLs)
- [ ] Cross-user access to `/dashboard/requests/[other-id]` returns `404`
- [ ] Check mobile widths (`320`, `375`, `768`, `1024`, `1440px`) for zero horizontal scroll
- [ ] Run Google Lighthouse on mobile & verify Open Graph preview on WhatsApp/LinkedIn/X

---

## 7. Local Backup & Running Commands
- Original static HTML files are preserved untouched in `legacy-backup/`.
- Local dev: `npm run dev`
- Local production: `npm run build && npm run start`

