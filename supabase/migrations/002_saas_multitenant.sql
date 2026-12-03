-- AssetFlow v2 — multi-tenant SaaS + operational modules
-- Apply AFTER 001_assetflow.sql.

create extension if not exists pgcrypto;

do $$ begin create type public.request_status as enum ('draft','submitted','approved','rejected','fulfilled','cancelled'); exception when duplicate_object then null; end $$;
do $$ begin create type public.maintenance_status as enum ('open','diagnosis','waiting_approval','in_repair','completed','cancelled'); exception when duplicate_object then null; end $$;
do $$ begin create type public.priority_level as enum ('low','medium','high','critical'); exception when duplicate_object then null; end $$;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  primary_color text default '#3467f6',
  asset_prefix text not null default 'AST',
  plan text not null default 'business' check (plan in ('starter','business','enterprise')),
  subscription_status text not null default 'trialing' check (subscription_status in ('trialing','active','past_due','cancelled')),
  trial_ends_at timestamptz default (now() + interval '30 days'),
  asset_limit integer not null default 5000 check (asset_limit > 0),
  user_limit integer not null default 50 check (user_limit > 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.organizations(id,name,slug,plan,subscription_status,asset_limit,user_limit)
values ('00000000-0000-0000-0000-000000000001','Default Organization','default-organization','business','active',5000,50)
on conflict (id) do nothing;

alter table public.profiles add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.employees add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.asset_categories add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.locations add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.vendors add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.assets add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.asset_events add column if not exists organization_id uuid references public.organizations(id) on delete restrict;
alter table public.audit_logs add column if not exists organization_id uuid references public.organizations(id) on delete restrict;

update public.profiles set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;
update public.employees set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;
update public.asset_categories set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;
update public.locations set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;
update public.vendors set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;
update public.assets set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;
update public.asset_events e set organization_id=a.organization_id from public.assets a where e.asset_id=a.id and e.organization_id is null;
update public.audit_logs set organization_id='00000000-0000-0000-0000-000000000001' where organization_id is null;

alter table public.employees alter column organization_id set not null;
alter table public.asset_categories alter column organization_id set not null;
alter table public.locations alter column organization_id set not null;
alter table public.vendors alter column organization_id set not null;
alter table public.assets alter column organization_id set not null;
alter table public.asset_events alter column organization_id set not null;
alter table public.audit_logs alter column organization_id set not null;

-- Replace global master-data uniqueness with tenant-scoped uniqueness.
alter table public.employees drop constraint if exists employees_employee_code_key;
alter table public.employees drop constraint if exists employees_email_key;
alter table public.asset_categories drop constraint if exists asset_categories_name_key;
alter table public.locations drop constraint if exists locations_code_key;
alter table public.locations drop constraint if exists locations_name_key;
alter table public.vendors drop constraint if exists vendors_name_key;
alter table public.assets drop constraint if exists assets_serial_number_key;
create unique index if not exists employees_org_code_uidx on public.employees(organization_id,employee_code);
create unique index if not exists employees_org_email_uidx on public.employees(organization_id,lower(email));
create unique index if not exists categories_org_name_uidx on public.asset_categories(organization_id,lower(name));
create unique index if not exists locations_org_code_uidx on public.locations(organization_id,code) where code is not null;
create unique index if not exists locations_org_name_uidx on public.locations(organization_id,lower(name));
create unique index if not exists vendors_org_name_uidx on public.vendors(organization_id,lower(name));
create unique index if not exists assets_org_serial_uidx on public.assets(organization_id,serial_number) where serial_number is not null;
create index if not exists profiles_org_idx on public.profiles(organization_id);
create index if not exists assets_org_idx on public.assets(organization_id);

create or replace function public.current_organization_id() returns uuid
language sql stable security definer set search_path=public as $$
  select organization_id from public.profiles where id=auth.uid() and active=true;
$$;

create or replace function public.bootstrap_organization(p_name text,p_slug text) returns uuid
language plpgsql security definer set search_path=public as $$
declare v_org uuid; v_profile_org uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select organization_id into v_profile_org from public.profiles where id=auth.uid() for update;
  if v_profile_org is not null then raise exception 'User already belongs to an organization'; end if;
  if length(trim(p_name))<2 or length(trim(p_slug))<2 then raise exception 'Invalid organization'; end if;
  insert into public.organizations(name,slug,created_by) values(trim(p_name),lower(trim(p_slug)),auth.uid()) returning id into v_org;
  update public.profiles set organization_id=v_org,role='super_admin',active=true where id=auth.uid();
  insert into public.asset_categories(organization_id,name) values(v_org,'Laptop'),(v_org,'Monitor'),(v_org,'Mobile Phone'),(v_org,'Network'),(v_org,'Furniture'),(v_org,'Peripheral');
  insert into public.locations(organization_id,code,name) values(v_org,'HQ','Head Office'),(v_org,'REM','Remote Employee'),(v_org,'STO','IT Storage');
  return v_org;
end; $$;
grant execute on function public.bootstrap_organization(text,text) to authenticated;

-- Tenant-aware asset tags.
alter table public.assets alter column asset_tag drop default;
create or replace function public.set_tenant_asset_tag() returns trigger language plpgsql as $$
declare v_prefix text;
begin
  if new.asset_tag is null or btrim(new.asset_tag)='' then
    select asset_prefix into v_prefix from public.organizations where id=new.organization_id;
    new.asset_tag := coalesce(v_prefix,'AST') || '-' || lpad(nextval('public.asset_tag_seq')::text,6,'0');
  end if;
  return new;
end; $$;
drop trigger if exists tenant_asset_tag_before_insert on public.assets;
create trigger tenant_asset_tag_before_insert before insert on public.assets for each row execute function public.set_tenant_asset_tag();

create sequence if not exists public.request_no_seq start with 121;
create sequence if not exists public.maintenance_no_seq start with 71;

create table if not exists public.asset_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  asset_id uuid not null references public.assets(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete restrict,
  condition_out public.asset_condition not null default 'good',
  condition_in public.asset_condition,
  assigned_at timestamptz not null default now(),
  returned_at timestamptz,
  assigned_by uuid references public.profiles(id) on delete set null,
  returned_by uuid references public.profiles(id) on delete set null,
  notes text
);
create index if not exists assignments_org_idx on public.asset_assignments(organization_id,assigned_at desc);
create index if not exists assignments_asset_open_idx on public.asset_assignments(asset_id) where returned_at is null;

create table if not exists public.asset_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  request_no text not null default ('REQ-' || lpad(nextval('public.request_no_seq')::text,6,'0')),
  requester_id uuid not null references public.employees(id) on delete restrict,
  category_id uuid references public.asset_categories(id) on delete set null,
  requested_asset_name text not null,
  justification text not null,
  priority public.priority_level not null default 'medium',
  status public.request_status not null default 'submitted',
  needed_by date,
  approver_id uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  fulfilled_asset_id uuid references public.assets(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(organization_id,request_no)
);
create index if not exists requests_org_status_idx on public.asset_requests(organization_id,status,created_at desc);

create table if not exists public.maintenance_tickets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  ticket_no text not null default ('MNT-' || lpad(nextval('public.maintenance_no_seq')::text,6,'0')),
  asset_id uuid not null references public.assets(id) on delete restrict,
  title text not null,
  description text,
  priority public.priority_level not null default 'medium',
  status public.maintenance_status not null default 'open',
  vendor_id uuid references public.vendors(id) on delete set null,
  estimated_cost numeric(18,2) check(estimated_cost is null or estimated_cost>=0),
  actual_cost numeric(18,2) check(actual_cost is null or actual_cost>=0),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(organization_id,ticket_no)
);
create index if not exists maintenance_org_status_idx on public.maintenance_tickets(organization_id,status,created_at desc);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  sku text not null,
  name text not null,
  unit text not null default 'pcs',
  quantity_on_hand integer not null default 0 check(quantity_on_hand>=0),
  reorder_level integer not null default 0 check(reorder_level>=0),
  unit_cost numeric(18,2) check(unit_cost is null or unit_cost>=0),
  location_id uuid references public.locations(id) on delete set null,
  vendor_id uuid references public.vendors(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(organization_id,sku)
);
create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  item_id uuid not null references public.inventory_items(id) on delete cascade,
  quantity_delta integer not null check(quantity_delta<>0),
  reason text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.asset_attachments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  asset_id uuid not null references public.assets(id) on delete cascade,
  file_name text not null,
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint check(size_bytes is null or size_bytes>=0),
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_profile_idx on public.notifications(profile_id,read_at,created_at desc);

-- Updated timestamps.
drop trigger if exists organizations_updated on public.organizations;
create trigger organizations_updated before update on public.organizations for each row execute function public.set_updated_at();
drop trigger if exists requests_updated on public.asset_requests;
create trigger requests_updated before update on public.asset_requests for each row execute function public.set_updated_at();
drop trigger if exists maintenance_updated on public.maintenance_tickets;
create trigger maintenance_updated before update on public.maintenance_tickets for each row execute function public.set_updated_at();
drop trigger if exists inventory_updated on public.inventory_items;
create trigger inventory_updated before update on public.inventory_items for each row execute function public.set_updated_at();

-- Replace permissive v1 policies with strict tenant isolation.
drop policy if exists "profiles readable by self or managers" on public.profiles;
drop policy if exists "profiles editable by super admin" on public.profiles;
drop policy if exists "employees readable" on public.employees;
drop policy if exists "employees writable by managers" on public.employees;
drop policy if exists "categories readable" on public.asset_categories;
drop policy if exists "categories writable" on public.asset_categories;
drop policy if exists "locations readable" on public.locations;
drop policy if exists "locations writable" on public.locations;
drop policy if exists "vendors readable" on public.vendors;
drop policy if exists "vendors writable" on public.vendors;
drop policy if exists "assets readable" on public.assets;
drop policy if exists "assets insert managers" on public.assets;
drop policy if exists "assets update managers" on public.assets;
drop policy if exists "assets delete super admin" on public.assets;
drop policy if exists "events readable" on public.asset_events;
drop policy if exists "events insert managers" on public.asset_events;
drop policy if exists "audit readable managers" on public.audit_logs;
drop policy if exists "audit insert managers" on public.audit_logs;

alter table public.organizations enable row level security;
alter table public.asset_assignments enable row level security;
alter table public.asset_requests enable row level security;
alter table public.maintenance_tickets enable row level security;
alter table public.inventory_items enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.asset_attachments enable row level security;
alter table public.notifications enable row level security;

create policy organizations_read_own on public.organizations for select to authenticated using(id=public.current_organization_id());
create policy organizations_update_admin on public.organizations for update to authenticated using(id=public.current_organization_id() and public.current_app_role()='super_admin') with check(id=public.current_organization_id());
create policy profiles_read_tenant on public.profiles for select to authenticated using(id=auth.uid() or (organization_id=public.current_organization_id() and public.can_manage_assets()));
create policy profiles_update_admin_tenant on public.profiles for update to authenticated using(organization_id=public.current_organization_id() and public.current_app_role()='super_admin') with check(organization_id=public.current_organization_id());
create policy employees_read_tenant on public.employees for select to authenticated using(organization_id=public.current_organization_id());
create policy employees_write_tenant on public.employees for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy categories_read_tenant on public.asset_categories for select to authenticated using(organization_id=public.current_organization_id());
create policy categories_write_tenant on public.asset_categories for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy locations_read_tenant on public.locations for select to authenticated using(organization_id=public.current_organization_id());
create policy locations_write_tenant on public.locations for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy vendors_read_tenant on public.vendors for select to authenticated using(organization_id=public.current_organization_id());
create policy vendors_write_tenant on public.vendors for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy assets_read_tenant on public.assets for select to authenticated using(organization_id=public.current_organization_id());
create policy assets_insert_tenant on public.assets for insert to authenticated with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy assets_update_tenant on public.assets for update to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy assets_delete_tenant on public.assets for delete to authenticated using(organization_id=public.current_organization_id() and public.current_app_role()='super_admin');
create policy events_read_tenant on public.asset_events for select to authenticated using(organization_id=public.current_organization_id());
create policy events_insert_tenant on public.asset_events for insert to authenticated with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy audit_read_tenant on public.audit_logs for select to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy audit_insert_tenant on public.audit_logs for insert to authenticated with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy assignments_read_tenant on public.asset_assignments for select to authenticated using(organization_id=public.current_organization_id());
create policy assignments_write_tenant on public.asset_assignments for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy requests_read_tenant on public.asset_requests for select to authenticated using(organization_id=public.current_organization_id());
create policy requests_insert_tenant on public.asset_requests for insert to authenticated with check(organization_id=public.current_organization_id());
create policy requests_update_tenant on public.asset_requests for update to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy maintenance_read_tenant on public.maintenance_tickets for select to authenticated using(organization_id=public.current_organization_id());
create policy maintenance_write_tenant on public.maintenance_tickets for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy inventory_read_tenant on public.inventory_items for select to authenticated using(organization_id=public.current_organization_id());
create policy inventory_write_tenant on public.inventory_items for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy movements_read_tenant on public.inventory_movements for select to authenticated using(organization_id=public.current_organization_id());
create policy movements_insert_tenant on public.inventory_movements for insert to authenticated with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy attachments_read_tenant on public.asset_attachments for select to authenticated using(organization_id=public.current_organization_id());
create policy attachments_write_tenant on public.asset_attachments for all to authenticated using(organization_id=public.current_organization_id() and public.can_manage_assets()) with check(organization_id=public.current_organization_id() and public.can_manage_assets());
create policy notifications_read_self on public.notifications for select to authenticated using(organization_id=public.current_organization_id() and profile_id=auth.uid());
create policy notifications_update_self on public.notifications for update to authenticated using(organization_id=public.current_organization_id() and profile_id=auth.uid()) with check(organization_id=public.current_organization_id() and profile_id=auth.uid());

-- Transactional lifecycle RPCs with assignment history + tenant checks.
create or replace function public.assign_asset(p_asset_id uuid,p_employee_id uuid,p_notes text default null,p_condition_out public.asset_condition default 'good')
returns void language plpgsql security invoker as $$
declare old_status public.asset_status; v_org uuid; v_emp_org uuid;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  select status,organization_id into old_status,v_org from public.assets where id=p_asset_id for update;
  select organization_id into v_emp_org from public.employees where id=p_employee_id;
  if v_org is null or v_org<>public.current_organization_id() or v_emp_org<>v_org then raise exception 'Tenant mismatch'; end if;
  if old_status<>'available' then raise exception 'Only available assets can be assigned'; end if;
  update public.assets set status='assigned',assigned_to=p_employee_id,condition=p_condition_out,updated_by=auth.uid() where id=p_asset_id;
  insert into public.asset_assignments(organization_id,asset_id,employee_id,condition_out,assigned_by,notes) values(v_org,p_asset_id,p_employee_id,p_condition_out,auth.uid(),p_notes);
  insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,employee_id,actor_id,notes) values(v_org,p_asset_id,'assigned',old_status,'assigned',p_employee_id,auth.uid(),p_notes);
  insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata) values(v_org,auth.uid(),'asset',p_asset_id,'assign',jsonb_build_object('employee_id',p_employee_id));
end; $$;

grant execute on function public.assign_asset(uuid,uuid,text,public.asset_condition) to authenticated;
drop function if exists public.assign_asset(uuid,uuid,text);

create or replace function public.return_asset(p_asset_id uuid,p_condition public.asset_condition,p_notes text default null)
returns void language plpgsql security invoker as $$
declare old_status public.asset_status; old_employee uuid; v_org uuid; v_new public.asset_status;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  select status,assigned_to,organization_id into old_status,old_employee,v_org from public.assets where id=p_asset_id for update;
  if v_org<>public.current_organization_id() then raise exception 'Tenant mismatch'; end if;
  if old_status<>'assigned' then raise exception 'Only assigned assets can be returned'; end if;
  v_new:=case when p_condition='repair' then 'maintenance'::public.asset_status else 'available'::public.asset_status end;
  update public.assets set status=v_new,condition=p_condition,assigned_to=null,updated_by=auth.uid() where id=p_asset_id;
  update public.asset_assignments set returned_at=now(),returned_by=auth.uid(),condition_in=p_condition where asset_id=p_asset_id and returned_at is null;
  insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,employee_id,actor_id,notes) values(v_org,p_asset_id,'returned',old_status,v_new,old_employee,auth.uid(),p_notes);
  insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata) values(v_org,auth.uid(),'asset',p_asset_id,'return',jsonb_build_object('condition',p_condition));
end; $$;

create or replace function public.set_asset_status(p_asset_id uuid,p_status public.asset_status,p_notes text default null)
returns void language plpgsql security invoker as $$
declare old_status public.asset_status; v_org uuid;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  if p_status='assigned' then raise exception 'Use assign_asset for assignment'; end if;
  select status,organization_id into old_status,v_org from public.assets where id=p_asset_id for update;
  if v_org is null then raise exception 'Asset not found'; end if;
  if v_org<>public.current_organization_id() then raise exception 'Tenant mismatch'; end if;
  if old_status='assigned' then
    update public.asset_assignments set returned_at=now(),returned_by=auth.uid(),condition_in=case when p_status='maintenance' then 'repair'::public.asset_condition else condition_out end where asset_id=p_asset_id and returned_at is null;
  end if;
  update public.assets set status=p_status,assigned_to=null,condition=case when p_status='maintenance' then 'repair'::public.asset_condition else condition end,updated_by=auth.uid() where id=p_asset_id;
  insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,actor_id,notes) values(v_org,p_asset_id,case when p_status='maintenance' then 'maintenance_started' else 'status_changed' end,old_status,p_status,auth.uid(),p_notes);
  insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata) values(v_org,auth.uid(),'asset',p_asset_id,'status_change',jsonb_build_object('from',old_status,'to',p_status));
end; $$;

create or replace function public.adjust_inventory(p_item_id uuid,p_delta integer,p_reason text)
returns void language plpgsql security invoker as $$
declare v_org uuid; v_qty integer;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  if p_delta=0 then raise exception 'Adjustment cannot be zero'; end if;
  select organization_id,quantity_on_hand into v_org,v_qty from public.inventory_items where id=p_item_id for update;
  if v_org<>public.current_organization_id() then raise exception 'Tenant mismatch'; end if;
  if v_qty+p_delta<0 then raise exception 'Insufficient stock'; end if;
  update public.inventory_items set quantity_on_hand=v_qty+p_delta where id=p_item_id;
  insert into public.inventory_movements(organization_id,item_id,quantity_delta,reason,actor_id) values(v_org,p_item_id,p_delta,p_reason,auth.uid());
  insert into public.audit_logs(organization_id,actor_id,entity_type,entity_id,action,metadata) values(v_org,auth.uid(),'inventory',p_item_id,'adjust',jsonb_build_object('delta',p_delta,'reason',p_reason));
end; $$;
grant execute on function public.adjust_inventory(uuid,integer,text) to authenticated;

-- Private attachment bucket: file path MUST start with organization UUID.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('asset-files','asset-files',false,10000000,array['application/pdf','image/png','image/jpeg','text/csv','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists asset_files_read_tenant on storage.objects;
drop policy if exists asset_files_insert_tenant on storage.objects;
drop policy if exists asset_files_delete_tenant on storage.objects;
create policy asset_files_read_tenant on storage.objects for select to authenticated using(bucket_id='asset-files' and (storage.foldername(name))[1]=public.current_organization_id()::text);
create policy asset_files_insert_tenant on storage.objects for insert to authenticated with check(bucket_id='asset-files' and public.can_manage_assets() and (storage.foldername(name))[1]=public.current_organization_id()::text);
create policy asset_files_delete_tenant on storage.objects for delete to authenticated using(bucket_id='asset-files' and public.can_manage_assets() and (storage.foldername(name))[1]=public.current_organization_id()::text);

-- Commercial entitlement guard: hard-stop asset creation when subscription is inactive or quota is reached.
create or replace function public.enforce_asset_entitlement() returns trigger
language plpgsql security definer set search_path=public as $$
declare v_limit integer; v_status text; v_count bigint;
begin
  select asset_limit,subscription_status into v_limit,v_status from public.organizations where id=new.organization_id;
  if v_status not in ('trialing','active') then raise exception 'Subscription is not active'; end if;
  select count(*) into v_count from public.assets where organization_id=new.organization_id;
  if v_count>=v_limit then raise exception 'Asset limit reached for current plan'; end if;
  return new;
end; $$;
drop trigger if exists enforce_asset_entitlement_before_insert on public.assets;
create trigger enforce_asset_entitlement_before_insert before insert on public.assets for each row execute function public.enforce_asset_entitlement();

-- Optional link between application user and employee record for self-service requests.
alter table public.profiles add column if not exists employee_id uuid references public.employees(id) on delete set null;
create unique index if not exists profiles_org_employee_uidx on public.profiles(organization_id,employee_id) where employee_id is not null;
