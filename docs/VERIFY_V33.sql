-- AssetFlow v3.3 read-only verification; safe to run on existing database.
select tablename, rowsecurity
from pg_tables
where schemaname='public'
  and tablename in ('stocktake_sessions','stocktake_checks','employee_offboarding','asset_issue_reports')
order by tablename;

select p.proname, pg_get_function_identity_arguments(p.oid) as arguments
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in ('record_stocktake_check','complete_stocktake','transfer_asset','complete_employee_offboarding','update_internal_issue_status')
order by p.proname;

select tablename,policyname,cmd
from pg_policies where schemaname='public' and tablename in ('stocktake_sessions','stocktake_checks','employee_offboarding','asset_issue_reports')
order by tablename,policyname;
