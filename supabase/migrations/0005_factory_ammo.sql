-- Factory (boxed) ammunition recorded as a load so strings, groups and velocity work the same way.
-- Additive and nullable: existing rows and older app versions are unaffected.
alter table public.load_recipes
  add column if not exists is_factory boolean not null default false,
  add column if not exists ammo_brand text,
  add column if not exists ammo_product text,
  add column if not exists ammo_bullet text,
  add column if not exists ammo_lot text,
  add column if not exists box_velocity_fps numeric,
  add column if not exists box_barrel_inches numeric;
