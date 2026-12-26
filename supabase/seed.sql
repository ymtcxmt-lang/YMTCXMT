-- ============================================================================
-- Placeholder Seed Data (Editable by Admin — NO invented real business info)
-- Run AFTER 001_schema.sql in Supabase SQL Editor
-- ============================================================================

insert into public.token_packs (slug, name, tokens, price_usd, price_inr, price_inr_label, description, is_active, sort_order)
values
  ('starter-10', 'Starter Pack', 10, 1.00, null, '[INR_PRICE]', 'Pay-per-solution starter credit (editable by admin).', true, 1),
  ('standard-100', 'Standard Pack', 100, 10.00, null, '[INR_PRICE]', 'Flexible balance for multiple online resolutions (editable by admin).', true, 2)
on conflict (slug) do nothing;

insert into public.payment_settings (region, upi_id, bank_account_name, bank_account_number, bank_ifsc_swift, paypal_email, instructions)
values
  (
    'GLOBAL',
    '',
    'USDT',
    '0x1e6bd8532870b9c0ff9deb04be8ce433876134ce',
    'BEP20 (Binance Smart Chain)',
    '****97955',
    'Send exact USDT (BEP20 / Binance Smart Chain only) to the wallet address below, then upload the payment screenshot and transaction hash.'
  )
on conflict (region) do nothing;

