-- Read-only check, safe to execute after migration 005.
select table_name,column_name,data_type from information_schema.columns
where table_schema='public' and table_name='assets' and column_name='image_path';
select p.proname,pg_get_function_identity_arguments(p.oid) as parameters
from pg_proc p join pg_namespace n on p.pronamespace=n.oid
where n.nspname='public' and p.proname in (
 'archive_employees','delete_location_if_unused','delete_category_if_unused','register_asset_and_assign'
) order by p.proname;
select id,name,asset_prefix from public.organizations order by name;
