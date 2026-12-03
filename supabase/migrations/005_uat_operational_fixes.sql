-- AssetFlow v3.4 UAT patch. Apply ONCE after 001-004 (backup first).
-- Non-destructive: retains existing employees, assets, assignments and attachments.

begin;

alter table public.assets add column if not exists image_path text;

-- Atomic registration + immediate custody when an employee is selected.
-- The entire function rolls back if the assignment cannot be completed.
create or replace function public.register_asset_and_assign(p_asset jsonb,p_employee_id uuid,p_notes text default null)
returns uuid language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_id uuid; v_org uuid; v_condition public.asset_condition;
begin
  if not public.can_manage_assets() then raise exception 'IT Admin permission required'; end if;
  v_org:=public.current_organization_id();
  if v_org is null then raise exception 'Organization not found'; end if;
  if not exists (select 1 from public.employees where id=p_employee_id and organization_id=v_org and active=true)
    then raise exception 'Employee not active or not in this organization'; end if;
  v_condition:=coalesce(nullif(p_asset->>'condition','')::public.asset_condition,'new'::public.asset_condition);
  insert into public.assets (
    organization_id,asset_tag,name,serial_number,brand,model,condition,
    category_id,location_id,vendor_id,purchase_date,purchase_price,warranty_until,
    po_number,notes,created_by,updated_by
  ) values (
    v_org,nullif(p_asset->>'asset_tag',''),p_asset->>'name',nullif(p_asset->>'serial_number',''),
    nullif(p_asset->>'brand',''),nullif(p_asset->>'model',''),v_condition,
    nullif(p_asset->>'category_id','')::uuid,nullif(p_asset->>'location_id','')::uuid,
    nullif(p_asset->>'vendor_id','')::uuid,nullif(p_asset->>'purchase_date','')::date,
    nullif(p_asset->>'purchase_price','')::numeric,nullif(p_asset->>'warranty_until','')::date,
    nullif(p_asset->>'po_number',''),nullif(p_asset->>'notes',''),auth.uid(),auth.uid()
  ) returning id into v_id;
  insert into public.asset_events (organization_id,asset_id,event_type,to_status,actor_id,notes)
    values (v_org,v_id,'registered','available',auth.uid(),'Asset registered');
  insert into public.audit_logs (organization_id,actor_id,entity_type,entity_id,action)
    values (v_org,auth.uid(),'asset',v_id,'create');
  perform public.assign_asset(v_id,p_employee_id,coalesce(p_notes,'Assigned during asset registration'),v_condition);
  return v_id;
end;
$$;

-- Archive instead of physically deleting employee records: keeps historic assignments and audit readable.
create or replace function public.archive_employees(p_employee_ids uuid[])
returns integer language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid; v_expected integer; v_updated integer;
begin
  if not public.can_manage_assets() then raise exception 'IT Admin permission required'; end if;
  v_org:=public.current_organization_id();
  v_expected:=cardinality(array(select distinct unnest(p_employee_ids)));
  if v_expected<1 or v_expected>100 then raise exception 'Select between 1 and 100 employees'; end if;
  perform 1 from public.employees where organization_id=v_org and id=any(p_employee_ids) for update;
  if (select count(*) from public.employees where organization_id=v_org and id=any(p_employee_ids))<>v_expected
    then raise exception 'Some employees do not belong to your organization'; end if;
  if exists (select 1 from public.assets where organization_id=v_org and status='assigned' and assigned_to=any(p_employee_ids))
    then raise exception 'Return or transfer assigned assets before archiving these employees'; end if;
  if exists (select 1 from public.profiles where organization_id=v_org and active=true and employee_id=any(p_employee_ids))
    then raise exception 'Disable linked active login accounts before archiving employees'; end if;
  update public.employees set active=false where organization_id=v_org and id=any(p_employee_ids) and active=true;
  get diagnostics v_updated=row_count;
  insert into public.audit_logs(organization_id,actor_id,entity_type,action,metadata)
    values(v_org,auth.uid(),'employee','bulk_archive',jsonb_build_object('employee_ids',p_employee_ids,'count',v_updated));
  return v_updated;
end;
$$;

create or replace function public.delete_location_if_unused(p_id uuid)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid;
begin
 if not public.can_manage_assets() then raise exception 'IT Admin permission required'; end if;
 v_org:=public.current_organization_id();
 perform 1 from public.locations where id=p_id and organization_id=v_org for update;
 if not found then raise exception 'Location not found'; end if;
 if exists(select 1 from public.assets where organization_id=v_org and location_id=p_id)
    or exists(select 1 from public.inventory_items where organization_id=v_org and location_id=p_id)
    or exists(select 1 from public.stocktake_sessions where organization_id=v_org and location_id=p_id)
    or exists(select 1 from public.stocktake_checks where organization_id=v_org and observed_location_id=p_id)
    then raise exception 'Location is in use. Move its assets/stock/stocktakes before deletion'; end if;
 delete from public.locations where id=p_id and organization_id=v_org;
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action) values(v_org,auth.uid(),'location',p_id,'delete');
end;
$$;

create or replace function public.delete_category_if_unused(p_id uuid)
returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare v_org uuid;
begin
 if not public.can_manage_assets() then raise exception 'IT Admin permission required'; end if;
 v_org:=public.current_organization_id();
 perform 1 from public.asset_categories where id=p_id and organization_id=v_org for update;
 if not found then raise exception 'Category not found'; end if;
 if exists(select 1 from public.assets where organization_id=v_org and category_id=p_id)
    or exists(select 1 from public.asset_requests where organization_id=v_org and category_id=p_id)
    then raise exception 'Category is in use. Reclassify assets and requests before deletion'; end if;
 delete from public.asset_categories where id=p_id and organization_id=v_org;
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action) values(v_org,auth.uid(),'category',p_id,'delete');
end;
$$;

revoke all on function public.register_asset_and_assign(jsonb,uuid,text) from public;
revoke all on function public.archive_employees(uuid[]) from public;
revoke all on function public.delete_location_if_unused(uuid) from public;
revoke all on function public.delete_category_if_unused(uuid) from public;
grant execute on function public.register_asset_and_assign(jsonb,uuid,text) to authenticated;
grant execute on function public.archive_employees(uuid[]) to authenticated;
grant execute on function public.delete_location_if_unused(uuid) to authenticated;
grant execute on function public.delete_category_if_unused(uuid) to authenticated;

-- Close a pre-existing integrity gap: a raw RPC call must never assign assets to archived staff.
-- Row share-lock coordinates with archive_employees' FOR UPDATE to avoid assignment/archive races.
create or replace function public.assign_asset(
  p_asset_id uuid,p_employee_id uuid,p_notes text default null,
  p_condition_out public.asset_condition default 'good'
) returns void language plpgsql security invoker set search_path=public,pg_temp as $$
declare old_status public.asset_status; v_org uuid; v_emp_org uuid; v_active boolean;
begin
 if not public.can_manage_assets() then raise exception 'IT Admin permission required'; end if;
 select status,organization_id into old_status,v_org from public.assets where id=p_asset_id for update;
 select organization_id,active into v_emp_org,v_active from public.employees where id=p_employee_id for share;
 if v_org is null or v_org<>public.current_organization_id() or v_emp_org<>v_org
    then raise exception 'Employee/asset tenant mismatch'; end if;
 if not coalesce(v_active,false) then raise exception 'Archived employee cannot receive assets'; end if;
 if old_status<>'available' then raise exception 'Only available assets can be assigned'; end if;
 update public.assets set status='assigned',assigned_to=p_employee_id,
   condition=p_condition_out,updated_by=auth.uid() where id=p_asset_id;
 insert into public.asset_assignments(organization_id,asset_id,employee_id,condition_out,assigned_by,notes)
   values(v_org,p_asset_id,p_employee_id,p_condition_out,auth.uid(),p_notes);
 insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,employee_id,actor_id,notes)
   values(v_org,p_asset_id,'assigned',old_status,'assigned',p_employee_id,auth.uid(),p_notes);
 insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata)
   values(v_org,auth.uid(),'asset',p_asset_id,'assign',jsonb_build_object('employee_id',p_employee_id));
end;
$$;
revoke all on function public.assign_asset(uuid,uuid,text,public.asset_condition) from public;
grant execute on function public.assign_asset(uuid,uuid,text,public.asset_condition) to authenticated;

commit;
