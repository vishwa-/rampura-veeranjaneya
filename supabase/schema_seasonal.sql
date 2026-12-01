-- Seasonal / festival presentation fields for poojas.
-- Run once in the Supabase SQL editor BEFORE deploying the code that selects
-- these columns (app/api/poojas, app/api/calendar). Additive and idempotent:
-- existing code ignores the new columns.
--
--   badge_en / badge_kn : optional label shown on pooja cards in place of the
--                         default "Sanctum Seva" (e.g. "Karthika Masa").
--   sort_order          : display order, lower shows first (default 100), so
--                         festival offerings can be listed ahead of daily sevas.

alter table poojas add column if not exists badge_en text;
alter table poojas add column if not exists badge_kn text;
alter table poojas add column if not exists sort_order int not null default 100;
