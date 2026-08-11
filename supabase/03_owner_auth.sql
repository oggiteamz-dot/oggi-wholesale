-- ============================================================================
-- OGGI WHOLESALE — OWNER ACCESS (migration 03): Supabase Auth owner writes
-- ----------------------------------------------------------------------------
-- WHAT THIS IS: lets a logged-in OWNER (someone signed in through Supabase Auth
--   with email + password) fully manage the data — add/edit products, see and
--   update orders, manage clients, edit wholesaler branding.
--
-- WHY IT'S SAFE: buyers use the public "anon" key and NEVER get a Supabase Auth
--   session (they "log in" only through the app-level client_login function, not
--   Supabase Auth). So the ONLY holders of an `authenticated` session are OGGI
--   owner accounts. These policies therefore grant management rights to owners
--   only, while buyers keep their limited anon access from migration 01.
--
-- Run this AFTER 01_schema.sql, in the Supabase SQL Editor.
-- ============================================================================

-- Make sure the authenticated (logged-in owner) role has table privileges;
-- Row Level Security below still governs what they can actually touch.
grant select, insert, update, delete
  on public.products, public.clients, public.orders, public.wholesalers
  to authenticated;

-- Owners may fully manage every table -----------------------------------------
drop policy if exists products_owner_all on public.products;
create policy products_owner_all on public.products
  for all to authenticated using (true) with check (true);

drop policy if exists clients_owner_all on public.clients;
create policy clients_owner_all on public.clients
  for all to authenticated using (true) with check (true);

drop policy if exists orders_owner_all on public.orders;
create policy orders_owner_all on public.orders
  for all to authenticated using (true) with check (true);

drop policy if exists wholesalers_owner_all on public.wholesalers;
create policy wholesalers_owner_all on public.wholesalers
  for all to authenticated using (true) with check (true);

-- Done. Owners now manage data once they sign in via Supabase Auth.
-- (Later, to make each owner see ONLY their own wholesaler, replace using(true)
--  with a wid->auth.uid() ownership check — not needed while OGGI is the sole operator.)
