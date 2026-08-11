-- ============================================================================
-- OGGI WHOLESALE — DEMO SEED (migration 02): the SQUARE tenant + demo logins
-- Run this AFTER 01_schema.sql, in the Supabase SQL Editor.
-- Safe to re-run: it upserts.
-- ============================================================================

-- 1. The demo wholesaler (tenant) --------------------------------------------
insert into public.wholesalers (wid, brand, name, currency, owner_phone, active)
values ('WS-001', 'SQUARE', 'Wholesale Order Catalog', '$', '9613141333', true)
on conflict (wid) do update
  set brand = excluded.brand, name = excluded.name,
      currency = excluded.currency, owner_phone = excluded.owner_phone, active = true;

-- 2. A few demo products (images can be updated later via the Builder app) -----
--    Buyer-facing price + internal cost/supplier/stock shown to prove the split.
insert into public.products (wid, sku, name, unit_label, unit_count, item_price, price,
                             mode, colors, sizes, highlight, highlight_label,
                             cost, supplier, country, sort)
values
 ('WS-001','DNM-13','Style 13 Jeans — Mid-Blue Wash','pack',6,13.50,81.00,'free',
   '[["Mid Blue","#4a6a90"]]','["28","30","32","34","36","38"]','featured','Featured',
   8.20,'Denim Mills Co.','Turkey',1),
 ('WS-001','SD22164','Tracksuit SD22164 — Black','set',null,null,27.00,'free',
   '[["Black","#1a1c22"]]','["S","M","L","XL","XXL"]','new','New',
   16.00,'ActiveWear Ltd.','China',2),
 ('WS-001','SQ19584','Hoodie SQ19584 — Burgundy','pack',6,15.50,93.00,'free',
   '[["Burgundy","#6d2733"]]','["S","M","L","XL","XXL"]','offer','Save 14%',
   9.10,'KnitHouse','Portugal',3),
 ('WS-001','SQ1013','Knit Polo SQ1013 — Charcoal','pack',6,16.00,96.00,'free',
   '[["Charcoal","#36393f"]]','["S","M","L","XL","XXL"]','','',
   9.80,'KnitHouse','Portugal',4)
on conflict do nothing;

-- 3. Demo login accounts (passwords are hashed by the helper function) ---------
--    Buyer 'square' gets 10% pricing; salesperson 'rep' can place orders for clients.
select public.upsert_client('WS-001','square','square123','SQUARE Buyer', 10, 'client');
select public.upsert_client('WS-001','rep','rep123','Sales Rep', 0, 'sales');

-- 4. Quick verification (optional) --------------------------------------------
-- select * from public.catalog_products where wid = 'WS-001';        -- buyer view (no cost)
-- select * from public.client_login('WS-001','square','square123');  -- should return ok=true, 10%
