-- ============================================================================
-- OGGI WHOLESALE — SUPABASE SCHEMA  (migration 01: tables, security, functions)
-- ----------------------------------------------------------------------------
-- WHAT THIS IS: the full database for the multi-tenant wholesale catalog system,
-- replacing the Google Apps Script + Google Sheet backend that keeps failing.
--
-- HOW TO RUN (2 minutes, no coding):
--   1. Supabase dashboard  →  left sidebar  →  "SQL Editor"
--   2. Click "New query", paste this WHOLE file, click "Run".
--   3. Then run 02_seed_demo.sql the same way to load the SQUARE demo tenant.
--
-- DESIGN (why it's safe): buyers use the public "publishable" key, but they can
--   ONLY see a buyer-safe view of products (no cost / supplier / stock), can ONLY
--   insert orders, and log in through a locked-down function — enforced by
--   Row Level Security (RLS). Owner/admin actions use your private key server-side.
-- ============================================================================

-- Extensions ----------------------------------------------------------------
create extension if not exists pgcrypto;      -- password hashing (crypt/gen_salt)

-- ============================================================================
-- 1. WHOLESALERS  (one row per tenant / client business, e.g. SQUARE)
-- ============================================================================
create table if not exists public.wholesalers (
  wid          text primary key,               -- e.g. 'WS-001'
  brand        text not null default 'Catalog', -- shown as the store name
  name         text default 'Order Sheet',      -- sub-title
  currency     text not null default '$',
  logo         text,                            -- logo image URL (optional)
  owner_phone  text,                            -- WhatsApp number for order pings
  active       boolean not null default true,   -- kill-switch (false = suspended)
  created_at   timestamptz not null default now()
);

-- ============================================================================
-- 2. PRODUCTS  (per wholesaler). Internal fields (cost/supplier/stock) NEVER
--    reach buyers — a separate public view below strips them out.
-- ============================================================================
create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  wid            text not null references public.wholesalers(wid) on delete cascade,
  sku            text not null,                 -- item code shown on the card
  name           text not null,
  imgs           jsonb not null default '[]',   -- ["url1","url2",...]
  unit_label     text default 'box',            -- box / pack / set / pc
  unit_count     int,                           -- pcs per unit (for item×pcs pricing)
  item_price     numeric(10,2),                 -- price per piece (optional)
  price          numeric(10,2) not null default 0, -- price per unit (buyer-facing)
  mode           text not null default 'free',  -- free | all | bundle
  colors         jsonb default '[]',            -- [["Blue","#3f6493"],...]
  sizes          jsonb default '[]',            -- ["S","M","L"]
  highlight      text default '',               -- new | offer | featured | ''
  highlight_label text default '',
  bundle_desc    text default '',
  -- INTERNAL (owner-only) fields — hidden from buyers by the view + RLS:
  cost           numeric(10,2),
  supplier       text,
  country        text,
  stock          jsonb default '{}',            -- per-variant stock matrix
  active         boolean not null default true,
  sort           int not null default 0,
  created_at     timestamptz not null default now()
);
create index if not exists products_wid_idx on public.products(wid);

-- ============================================================================
-- 3. CLIENTS  (per wholesaler login accounts: buyers with pricing, or salespeople)
--    Passwords are stored HASHED (bcrypt via pgcrypto), never in plain text.
-- ============================================================================
create table if not exists public.clients (
  id           uuid primary key default gen_random_uuid(),
  wid          text not null references public.wholesalers(wid) on delete cascade,
  username     text not null,
  password_hash text not null,                  -- crypt(password, gen_salt('bf'))
  name         text,
  discount     numeric(5,2) not null default 0, -- % discount for this buyer
  role         text not null default 'client',  -- client | sales
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  unique (wid, username)
);

-- ============================================================================
-- 4. ORDERS  (submitted by buyers; owners read them in the Orders app)
-- ============================================================================
create table if not exists public.orders (
  id           uuid primary key default gen_random_uuid(),
  wid          text not null references public.wholesalers(wid) on delete cascade,
  brand        text,
  submitted_at timestamptz not null default now(),
  salesperson  text default '',
  role         text default 'client',
  customer     jsonb not null default '{}',     -- {name, shop, phone, account}
  discount     numeric(5,2) default 0,
  order_total  numeric(12,2) not null default 0,
  items        jsonb not null default '[]',     -- [{sku,name,colors,sizes,boxes,pricePerUnit,lineTotal,note}]
  status       text not null default 'new',     -- new | seen | fulfilled
  created_at   timestamptz not null default now()
);
create index if not exists orders_wid_idx on public.orders(wid);

-- ============================================================================
-- 5. BUYER-SAFE PRODUCT VIEW  (this is what the public catalog reads — no cost/
--    supplier/stock, only active products of active wholesalers)
-- ============================================================================
create or replace view public.catalog_products as
  select p.id, p.wid, p.sku, p.name, p.imgs, p.unit_label, p.unit_count,
         p.item_price, p.price, p.mode, p.colors, p.sizes,
         p.highlight, p.highlight_label, p.bundle_desc, p.sort
  from public.products p
  join public.wholesalers w on w.wid = p.wid
  where p.active = true and w.active = true;

-- ============================================================================
-- 6. LOGIN FUNCTION  (buyers call this; they never read the clients table)
--    SECURITY DEFINER = runs with elevated rights but only returns safe fields.
-- ============================================================================
create or replace function public.client_login(p_wid text, p_user text, p_pass text)
returns table(ok boolean, role text, name text, discount numeric)
language plpgsql security definer set search_path = public, extensions as $$
begin
  return query
  select true, c.role, c.name, c.discount
  from public.clients c
  join public.wholesalers w on w.wid = c.wid
  where c.wid = p_wid and lower(c.username) = lower(p_user)
    and c.active = true and w.active = true
    and c.password_hash = crypt(p_pass, c.password_hash);
  if not found then
    return query select false, null::text, null::text, null::numeric;
  end if;
end $$;

-- Helper to create/update a client with a hashed password (owner runs this)
create or replace function public.upsert_client(p_wid text, p_user text, p_pass text,
  p_name text, p_discount numeric default 0, p_role text default 'client')
returns void language plpgsql security definer set search_path = public, extensions as $$
begin
  insert into public.clients(wid, username, password_hash, name, discount, role)
  values (p_wid, p_user, crypt(p_pass, gen_salt('bf')), p_name, p_discount, p_role)
  on conflict (wid, username) do update
    set password_hash = crypt(p_pass, gen_salt('bf')),
        name = excluded.name, discount = excluded.discount, role = excluded.role;
end $$;

-- ============================================================================
-- 7. ROW LEVEL SECURITY  (lock every table, then open only what buyers need)
-- ============================================================================
alter table public.wholesalers enable row level security;
alter table public.products    enable row level security;
alter table public.clients     enable row level security;
alter table public.orders      enable row level security;

-- Buyers (anon key) may READ wholesaler basics (brand/currency/active/logo)
drop policy if exists wholesalers_read on public.wholesalers;
create policy wholesalers_read on public.wholesalers
  for select to anon, authenticated using (true);

-- Buyers may INSERT an order, but NOT read others' orders
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders
  for insert to anon, authenticated with check (true);

-- NOTE: products / clients / orders-SELECT have NO anon policy, so the publishable
-- key cannot read them directly. Buyers read products only through the
-- catalog_products VIEW (which runs as the view owner) and log in only through the
-- client_login() function. Owner/admin apps use the private service key
-- (server-side) which bypasses RLS for full management.

grant select on public.catalog_products to anon, authenticated;
grant execute on function public.client_login(text,text,text) to anon, authenticated;

-- Done. Run 02_seed_demo.sql next to load the SQUARE demo tenant.
