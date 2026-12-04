-- MOSOPE'27 — Clear Test Gift Data
-- Run this in Supabase SQL Editor to wipe test cash gifts and pledges
-- while keeping your superadmin account (profiles) and categories intact.

begin;

-- 1. Remove all test physical gift pledges and cash gifts
truncate table public.gift_reservations, public.cash_gifts restart identity;

-- 2. Reset all registry gift items back to 'available'
update public.gift_items
set status = 'available';

-- 3. (Optional) Remove uploaded test payment proofs from private storage
-- delete from storage.objects where bucket_id = 'payment-proofs';

-- 4. (Optional) Uncomment the line below ONLY if you also want to delete all registry items
-- truncate table public.gift_items cascade;

commit;
