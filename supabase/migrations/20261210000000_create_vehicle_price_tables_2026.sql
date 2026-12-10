create table if not exists public.vehicle_price_tables_2026 (
  id bigint generated always as identity primary key,
  brand text not null,
  model_type text not null,
  commercial_start smallint,
  commercial_end smallint,
  engine_cc integer,
  cylinders smallint,
  engine_type text,
  power_kw numeric(8,2),
  cvf numeric(8,2),
  power_cv integer,
  value_eur integer not null check (value_eur > 0),
  source_reference text not null default 'BOE-A-2025-26357',
  source_annex text not null default 'I'
);


alter table public.vehicle_price_tables_2026 enable row level security;
revoke all on public.vehicle_price_tables_2026 from anon, authenticated;
grant select, insert, update, delete on public.vehicle_price_tables_2026 to service_role;

create index if not exists vehicle_price_2026_brand_idx
  on public.vehicle_price_tables_2026 (brand);
create index if not exists vehicle_price_2026_brand_model_idx
  on public.vehicle_price_tables_2026 (brand, model_type);

create unique index if not exists vehicle_price_2026_unique_all
  on public.vehicle_price_tables_2026 (
    brand, model_type, commercial_start, commercial_end, engine_cc,
    cylinders, engine_type, power_kw, cvf, power_cv, value_eur
  ) nulls not distinct;
