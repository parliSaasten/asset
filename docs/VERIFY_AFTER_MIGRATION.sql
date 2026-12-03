-- READ ONLY checks after running migration 003.
-- Supabase SQL Editor: run these queries to check the configuration / existing data.
select o.id, o.name, o.asset_prefix, o.asset_number_mode,
       o.asset_number_next, o.asset_number_padding
from public.organizations o order by o.created_at desc;

-- Existing tags should remain the same as before upgrade.
select a.asset_tag, a.name, a.status, a.created_at
from public.assets a order by a.created_at desc limit 20;

-- Ensure legacy quota trigger is no longer active.
select tgname from pg_trigger
where tgrelid='public.assets'::regclass and not tgisinternal
order by tgname;

-- Confirm the per-organization unique index exists.
select indexname from pg_indexes where schemaname='public' and tablename='assets'
  and indexname='assets_org_asset_tag_unique';

-- Inspect active policies on sensitive tables.
select tablename,policyname,cmd from pg_policies
where schemaname='public' and tablename in
 ('assets','employees','asset_requests','asset_assignments','asset_attachments','inventory_items')
order by tablename,policyname;
