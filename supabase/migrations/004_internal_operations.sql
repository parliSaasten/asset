-- AssetFlow v3.3: internal operations, additive migration after 003.
-- Back up first. Does not overwrite/delete existing assets, users or assignments.
-- Run on a test Supabase branch/project first. Never run showcase seed on live data.
begin;

create table if not exists public.stocktake_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 3 and 120),
  location_id uuid references public.locations(id) on delete set null,
  status text not null default 'open' check (status in ('open','completed')),
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index if not exists stocktake_sessions_org_idx on public.stocktake_sessions(organization_id,created_at desc);

create table if not exists public.stocktake_checks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  session_id uuid not null references public.stocktake_sessions(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete restrict,
  observed_condition public.asset_condition not null,
  observed_location_id uuid references public.locations(id) on delete set null,
  outcome text not null check (outcome in ('matched','attention')),
  notes text,
  checked_by uuid references public.profiles(id) on delete set null,
  checked_at timestamptz not null default now(),
  unique (session_id,asset_id)
);
create index if not exists stocktake_checks_org_idx on public.stocktake_checks(organization_id,session_id);

create table if not exists public.employee_offboarding (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  employee_id uuid not null references public.employees(id) on delete restrict,
  status text not null default 'open' check (status in ('open','completed')),
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  completed_by uuid references public.profiles(id) on delete set null,
  completed_at timestamptz,
  check (completed_at is null or status='completed')
);
create unique index if not exists employee_offboarding_one_open
  on public.employee_offboarding(organization_id,employee_id) where status='open';
create index if not exists employee_offboarding_org_idx on public.employee_offboarding(organization_id,status);

create table if not exists public.asset_issue_reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  employee_id uuid not null references public.employees(id) on delete restrict,
  asset_id uuid not null references public.assets(id) on delete restrict,
  reporter_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 3 and 140),
  description text not null check (char_length(btrim(description)) between 10 and 2000),
  priority public.priority_level not null default 'medium',
  status text not null default 'open' check (status in ('open','acknowledged','resolved')),
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists asset_issue_reports_org_idx on public.asset_issue_reports(organization_id,created_at desc);

alter table public.stocktake_sessions enable row level security;
alter table public.stocktake_checks enable row level security;
alter table public.employee_offboarding enable row level security;
alter table public.asset_issue_reports enable row level security;

drop policy if exists stocktake_sessions_internal on public.stocktake_sessions;
create policy stocktake_sessions_internal on public.stocktake_sessions for all to authenticated
  using (organization_id=public.current_organization_id() and public.can_manage_assets())
  with check (organization_id=public.current_organization_id() and public.can_manage_assets());
drop policy if exists stocktake_checks_internal on public.stocktake_checks;
create policy stocktake_checks_internal on public.stocktake_checks for all to authenticated
  using (organization_id=public.current_organization_id() and public.can_manage_assets())
  with check (organization_id=public.current_organization_id() and public.can_manage_assets());
drop policy if exists offboarding_internal on public.employee_offboarding;
create policy offboarding_internal on public.employee_offboarding for all to authenticated
  using (organization_id=public.current_organization_id() and public.can_manage_assets())
  with check (organization_id=public.current_organization_id() and public.can_manage_assets());
drop policy if exists issue_reports_select_internal on public.asset_issue_reports;
create policy issue_reports_select_internal on public.asset_issue_reports for select to authenticated
  using (organization_id=public.current_organization_id() and
    (public.can_manage_assets() or (reporter_id=auth.uid() and
      employee_id=(select p.employee_id from public.profiles p where p.id=auth.uid()))));
drop policy if exists issue_reports_insert_internal on public.asset_issue_reports;
create policy issue_reports_insert_internal on public.asset_issue_reports for insert to authenticated
  with check (organization_id=public.current_organization_id() and reporter_id=auth.uid() and
    employee_id=(select p.employee_id from public.profiles p where p.id=auth.uid()) and
    exists(select 1 from public.assets a where a.id=asset_id and
      a.organization_id=organization_id and a.assigned_to=employee_id));
drop policy if exists issue_reports_update_internal on public.asset_issue_reports;
create policy issue_reports_update_internal on public.asset_issue_reports for update to authenticated
  using (organization_id=public.current_organization_id() and public.can_manage_assets())
  with check (organization_id=public.current_organization_id() and public.can_manage_assets());

grant select,insert,update on public.stocktake_sessions,public.stocktake_checks,public.employee_offboarding,public.asset_issue_reports to authenticated;
-- Inventory evidence and departure records should never be silently deleted over client APIs.
revoke delete on public.stocktake_sessions,public.stocktake_checks,public.employee_offboarding,public.asset_issue_reports from public,anon,authenticated;

-- Cross-reference integrity: all linked records must belong to the same office workspace.
create or replace function public.validate_internal_relation_ownership()
returns trigger language plpgsql security invoker set search_path=public,pg_temp as $$
begin
  if tg_table_name='stocktake_sessions' then
    if new.location_id is not null and not exists(select 1 from public.locations l where l.id=new.location_id and l.organization_id=new.organization_id) then
      raise exception 'Stocktake location is outside organization'; end if;
  elsif tg_table_name='stocktake_checks' then
    if not exists(select 1 from public.stocktake_sessions s where s.id=new.session_id and s.organization_id=new.organization_id and s.status='open') then
      raise exception 'Stocktake session must be open and belong to organization'; end if;
    if not exists(select 1 from public.assets a where a.id=new.asset_id and a.organization_id=new.organization_id) then
      raise exception 'Stocktake asset is outside organization'; end if;
    if new.observed_location_id is not null and not exists(select 1 from public.locations l where l.id=new.observed_location_id and l.organization_id=new.organization_id) then
      raise exception 'Observed location is outside organization'; end if;
  elsif tg_table_name='employee_offboarding' then
    if not exists(select 1 from public.employees e where e.id=new.employee_id and e.organization_id=new.organization_id) then
      raise exception 'Offboarding employee is outside organization'; end if;
  elsif tg_table_name='asset_issue_reports' then
    if not exists(select 1 from public.employees e where e.id=new.employee_id and e.organization_id=new.organization_id) or
       not exists(select 1 from public.assets a where a.id=new.asset_id and a.organization_id=new.organization_id) or
       not exists(select 1 from public.profiles p where p.id=new.reporter_id and p.organization_id=new.organization_id) then
      raise exception 'Issue asset, reporter or employee is outside organization'; end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_stocktake_session_relation on public.stocktake_sessions;
create trigger guard_stocktake_session_relation before insert or update on public.stocktake_sessions
  for each row execute function public.validate_internal_relation_ownership();
drop trigger if exists guard_stocktake_check_relation on public.stocktake_checks;
create trigger guard_stocktake_check_relation before insert or update on public.stocktake_checks
  for each row execute function public.validate_internal_relation_ownership();
drop trigger if exists guard_offboarding_relation on public.employee_offboarding;
create trigger guard_offboarding_relation before insert or update on public.employee_offboarding
  for each row execute function public.validate_internal_relation_ownership();
drop trigger if exists guard_issue_relation on public.asset_issue_reports;
create trigger guard_issue_relation before insert or update on public.asset_issue_reports
  for each row execute function public.validate_internal_relation_ownership();

-- Atomic stocktake check: read master record, record discrepancy, never mutate asset implicitly.
create or replace function public.record_stocktake_check(
 p_session_id uuid,p_asset_tag text,p_condition public.asset_condition,
 p_location_id uuid default null,p_notes text default null)
returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid; v_session_status text; v_asset public.assets%rowtype; v_outcome text;
begin
 if not public.can_manage_assets() then raise exception 'IT Admin access required'; end if;
 v_org:=public.current_organization_id();
 select status into v_session_status from public.stocktake_sessions where id=p_session_id and organization_id=v_org for update;
 if not found or v_session_status<>'open' then raise exception 'Stock opname session is not open'; end if;
 select * into v_asset from public.assets where organization_id=v_org and asset_tag=upper(btrim(p_asset_tag));
 if not found then raise exception 'Asset Tag not found in your organization'; end if;
 if p_location_id is not null and not exists(select 1 from public.locations where id=p_location_id and organization_id=v_org) then
   raise exception 'Location does not belong to this organization';
 end if;
 v_outcome:=case when v_asset.condition=p_condition and (p_location_id is null or v_asset.location_id is not distinct from p_location_id)
    then 'matched' else 'attention' end;
 insert into public.stocktake_checks(organization_id,session_id,asset_id,observed_condition,observed_location_id,outcome,notes,checked_by)
 values(v_org,p_session_id,v_asset.id,p_condition,p_location_id,v_outcome,nullif(btrim(coalesce(p_notes,'')),''),auth.uid())
 on conflict(session_id,asset_id) do update set observed_condition=excluded.observed_condition,
   observed_location_id=excluded.observed_location_id,outcome=excluded.outcome,notes=excluded.notes,
   checked_by=excluded.checked_by,checked_at=now();
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
 values(v_org,auth.uid(),'stocktake',p_session_id,'asset_verified',jsonb_build_object('asset_tag',v_asset.asset_tag,'result',v_outcome));
 return v_outcome;
end;
$$;

create or replace function public.complete_stocktake(p_session_id uuid)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid; v_updated int;
begin
 if not public.can_manage_assets() then raise exception 'IT Admin access required'; end if;
 v_org:=public.current_organization_id();
 update public.stocktake_sessions set status='completed',completed_at=now()
 where id=p_session_id and organization_id=v_org and status='open';
 get diagnostics v_updated=row_count;
 if v_updated<>1 then raise exception 'Open stocktake not found'; end if;
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action)
 values(v_org,auth.uid(),'stocktake',p_session_id,'completed');
end;
$$;

-- Transfer is one transaction: end prior custody and start new custody without a gap.
create or replace function public.transfer_asset(
 p_asset_id uuid,p_employee_id uuid,p_condition_out public.asset_condition default 'good',p_notes text default null)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid; v_asset public.assets%rowtype;
begin
 if not public.can_manage_assets() then raise exception 'IT Admin access required'; end if;
 v_org:=public.current_organization_id();
 select * into v_asset from public.assets where id=p_asset_id and organization_id=v_org for update;
 if not found or v_asset.status<>'assigned' then raise exception 'Asset must be assigned to transfer'; end if;
 if v_asset.assigned_to=p_employee_id then raise exception 'Choose a different employee'; end if;
 if not exists(select 1 from public.employees where id=p_employee_id and organization_id=v_org and active=true) then
   raise exception 'Destination employee is unavailable'; end if;
 update public.asset_assignments set returned_at=now(),returned_by=auth.uid(),condition_in=p_condition_out
   where asset_id=p_asset_id and organization_id=v_org and returned_at is null;
 update public.assets set assigned_to=p_employee_id,condition=p_condition_out,updated_by=auth.uid() where id=p_asset_id;
 insert into public.asset_assignments(organization_id,asset_id,employee_id,condition_out,assigned_by,notes)
   values(v_org,p_asset_id,p_employee_id,p_condition_out,auth.uid(),p_notes);
 insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,employee_id,actor_id,notes)
   values(v_org,p_asset_id,'transferred','assigned','assigned',p_employee_id,auth.uid(),p_notes);
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
   values(v_org,auth.uid(),'asset',p_asset_id,'transfer',jsonb_build_object('from_employee',v_asset.assigned_to,'to_employee',p_employee_id));
end;
$$;

-- Offboarding cannot complete while employee still holds an asset.
create or replace function public.complete_employee_offboarding(p_case_id uuid)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid; v_employee uuid; v_status text;
begin
 if public.current_app_role()<>'super_admin' then raise exception 'Only Super Admin can finalize offboarding'; end if;
 v_org:=public.current_organization_id();
 select employee_id,status into v_employee,v_status from public.employee_offboarding
   where id=p_case_id and organization_id=v_org for update;
 if not found or v_status<>'open' then raise exception 'Open offboarding case not found'; end if;
 if exists(select 1 from public.assets where organization_id=v_org and status='assigned' and assigned_to=v_employee) then
   raise exception 'Return or transfer all employee assets before completing offboarding'; end if;
 update public.employee_offboarding set status='completed',completed_at=now(),completed_by=auth.uid() where id=p_case_id;
 update public.employees set active=false where id=v_employee and organization_id=v_org;
 update public.profiles set active=false where employee_id=v_employee and organization_id=v_org;
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
   values(v_org,auth.uid(),'employee',v_employee,'offboarding_completed',jsonb_build_object('case_id',p_case_id));
end;
$$;

-- Employee report creation is audited inside the same database transaction.
create or replace function public.audit_new_internal_issue()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
  insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
    values(new.organization_id,new.reporter_id,'issue',new.id,'reported',
      jsonb_build_object('asset_id',new.asset_id,'priority',new.priority));
  return new;
end;
$$;
drop trigger if exists audit_internal_issue_created on public.asset_issue_reports;
create trigger audit_internal_issue_created after insert on public.asset_issue_reports
  for each row execute function public.audit_new_internal_issue();

create or replace function public.update_internal_issue_status(p_issue_id uuid,p_status text)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid; v_count int;
begin
  if not public.can_manage_assets() then raise exception 'IT Admin access required'; end if;
  if p_status not in ('open','acknowledged','resolved') then raise exception 'Invalid issue status'; end if;
  v_org:=public.current_organization_id();
  update public.asset_issue_reports set status=p_status,
    resolved_at=case when p_status='resolved' then now() else null end
    where id=p_issue_id and organization_id=v_org;
  get diagnostics v_count=row_count;
  if v_count<>1 then raise exception 'Issue not found'; end if;
  insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action)
    values(v_org,auth.uid(),'issue',p_issue_id,'status_'||p_status);
end;
$$;

revoke all on function public.record_stocktake_check(uuid,text,public.asset_condition,uuid,text) from public;
revoke all on function public.complete_stocktake(uuid) from public;
revoke all on function public.transfer_asset(uuid,uuid,public.asset_condition,text) from public;
revoke all on function public.complete_employee_offboarding(uuid) from public;
revoke all on function public.update_internal_issue_status(uuid,text) from public;
grant execute on function public.record_stocktake_check(uuid,text,public.asset_condition,uuid,text) to authenticated;
grant execute on function public.complete_stocktake(uuid) to authenticated;
grant execute on function public.transfer_asset(uuid,uuid,public.asset_condition,text) to authenticated;
grant execute on function public.complete_employee_offboarding(uuid) to authenticated;
grant execute on function public.update_internal_issue_status(uuid,text) to authenticated;
commit;
