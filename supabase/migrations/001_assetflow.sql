-- AssetFlow Production Schema
-- Run in Supabase SQL Editor on a new project.

create extension if not exists pgcrypto;

create type public.app_role as enum ('super_admin', 'asset_admin', 'viewer');
create type public.asset_status as enum ('available', 'assigned', 'maintenance', 'retired', 'lost');
create type public.asset_condition as enum ('new', 'good', 'fair', 'poor', 'repair');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'New User',
  role public.app_role not null default 'viewer',
  department text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  employee_code text not null unique,
  full_name text not null,
  email text not null unique,
  department text,
  title text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.asset_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  name text not null unique,
  created_at timestamptz not null default now()
);

create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create sequence public.asset_tag_seq start with 1001;

create table public.assets (
  id uuid primary key default gen_random_uuid(),
  asset_tag text not null unique default ('AST-' || lpad(nextval('public.asset_tag_seq')::text, 6, '0')),
  name text not null,
  serial_number text unique,
  brand text,
  model text,
  status public.asset_status not null default 'available',
  condition public.asset_condition not null default 'new',
  category_id uuid references public.asset_categories(id) on delete set null,
  location_id uuid references public.locations(id) on delete set null,
  vendor_id uuid references public.vendors(id) on delete set null,
  assigned_to uuid references public.employees(id) on delete set null,
  purchase_date date,
  purchase_price numeric(18,2) check (purchase_price is null or purchase_price >= 0),
  warranty_until date,
  po_number text,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint assigned_status_consistency check (
    (status = 'assigned' and assigned_to is not null) or
    (status <> 'assigned' and assigned_to is null)
  )
);

create table public.asset_events (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references public.assets(id) on delete cascade,
  event_type text not null,
  from_status public.asset_status,
  to_status public.asset_status,
  employee_id uuid references public.employees(id) on delete set null,
  actor_id uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index assets_status_idx on public.assets(status);
create index assets_assigned_to_idx on public.assets(assigned_to);
create index assets_category_idx on public.assets(category_id);
create index assets_location_idx on public.assets(location_id);
create index asset_events_asset_idx on public.asset_events(asset_id, created_at desc);
create index audit_logs_entity_idx on public.audit_logs(entity_type, entity_id, created_at desc);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger employees_updated before update on public.employees for each row execute function public.set_updated_at();
create trigger assets_updated before update on public.assets for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.current_app_role() returns public.app_role
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and active = true;
$$;

create or replace function public.can_manage_assets() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.current_app_role() in ('super_admin','asset_admin'), false);
$$;

alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.asset_categories enable row level security;
alter table public.locations enable row level security;
alter table public.vendors enable row level security;
alter table public.assets enable row level security;
alter table public.asset_events enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles readable by self or managers" on public.profiles for select to authenticated
using (id = auth.uid() or public.can_manage_assets());
create policy "profiles editable by super admin" on public.profiles for update to authenticated
using (public.current_app_role() = 'super_admin') with check (public.current_app_role() = 'super_admin');

create policy "employees readable" on public.employees for select to authenticated using (true);
create policy "employees writable by managers" on public.employees for all to authenticated using (public.can_manage_assets()) with check (public.can_manage_assets());

create policy "categories readable" on public.asset_categories for select to authenticated using (true);
create policy "categories writable" on public.asset_categories for all to authenticated using (public.can_manage_assets()) with check (public.can_manage_assets());
create policy "locations readable" on public.locations for select to authenticated using (true);
create policy "locations writable" on public.locations for all to authenticated using (public.can_manage_assets()) with check (public.can_manage_assets());
create policy "vendors readable" on public.vendors for select to authenticated using (true);
create policy "vendors writable" on public.vendors for all to authenticated using (public.can_manage_assets()) with check (public.can_manage_assets());

create policy "assets readable" on public.assets for select to authenticated using (true);
create policy "assets insert managers" on public.assets for insert to authenticated with check (public.can_manage_assets());
create policy "assets update managers" on public.assets for update to authenticated using (public.can_manage_assets()) with check (public.can_manage_assets());
create policy "assets delete super admin" on public.assets for delete to authenticated using (public.current_app_role() = 'super_admin');

create policy "events readable" on public.asset_events for select to authenticated using (true);
create policy "events insert managers" on public.asset_events for insert to authenticated with check (public.can_manage_assets());
create policy "audit readable managers" on public.audit_logs for select to authenticated using (public.can_manage_assets());
create policy "audit insert managers" on public.audit_logs for insert to authenticated with check (public.can_manage_assets());

create or replace function public.assign_asset(p_asset_id uuid, p_employee_id uuid, p_notes text default null)
returns void language plpgsql security invoker as $$
declare old_status public.asset_status;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  select status into old_status from public.assets where id = p_asset_id for update;
  if old_status is null then raise exception 'Asset not found'; end if;
  if old_status <> 'available' then raise exception 'Only available assets can be assigned'; end if;
  update public.assets set status = 'assigned', assigned_to = p_employee_id, updated_by = auth.uid() where id = p_asset_id;
  insert into public.asset_events(asset_id,event_type,from_status,to_status,employee_id,actor_id,notes) values(p_asset_id,'assigned',old_status,'assigned',p_employee_id,auth.uid(),p_notes);
  insert into public.audit_logs(actor_id,entity_type,entity_id,action,metadata) values(auth.uid(),'asset',p_asset_id,'assign',jsonb_build_object('employee_id',p_employee_id));
end; $$;

create or replace function public.return_asset(p_asset_id uuid, p_condition public.asset_condition, p_notes text default null)
returns void language plpgsql security invoker as $$
declare old_status public.asset_status; old_employee uuid;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  select status, assigned_to into old_status, old_employee from public.assets where id = p_asset_id for update;
  if old_status <> 'assigned' then raise exception 'Only assigned assets can be returned'; end if;
  update public.assets set status = case when p_condition = 'repair' then 'maintenance'::public.asset_status else 'available'::public.asset_status end, condition = p_condition, assigned_to = null, updated_by = auth.uid() where id = p_asset_id;
  insert into public.asset_events(asset_id,event_type,from_status,to_status,employee_id,actor_id,notes) values(p_asset_id,'returned',old_status,case when p_condition='repair' then 'maintenance'::public.asset_status else 'available'::public.asset_status end,old_employee,auth.uid(),p_notes);
  insert into public.audit_logs(actor_id,entity_type,entity_id,action,metadata) values(auth.uid(),'asset',p_asset_id,'return',jsonb_build_object('condition',p_condition));
end; $$;

create or replace function public.set_asset_status(p_asset_id uuid, p_status public.asset_status, p_notes text default null)
returns void language plpgsql security invoker as $$
declare old_status public.asset_status;
begin
  if not public.can_manage_assets() then raise exception 'Not authorized'; end if;
  if p_status = 'assigned' then raise exception 'Use assign_asset for assignment'; end if;
  select status into old_status from public.assets where id = p_asset_id for update;
  if old_status is null then raise exception 'Asset not found'; end if;
  update public.assets set status = p_status, assigned_to = null, condition = case when p_status='maintenance' then 'repair'::public.asset_condition else condition end, updated_by = auth.uid() where id = p_asset_id;
  insert into public.asset_events(asset_id,event_type,from_status,to_status,actor_id,notes) values(p_asset_id,case when p_status='maintenance' then 'maintenance_started' else 'status_changed' end,old_status,p_status,auth.uid(),p_notes);
  insert into public.audit_logs(actor_id,entity_type,entity_id,action,metadata) values(auth.uid(),'asset',p_asset_id,'status_change',jsonb_build_object('from',old_status,'to',p_status));
end; $$;

grant execute on function public.assign_asset(uuid,uuid,text) to authenticated;
grant execute on function public.return_asset(uuid,public.asset_condition,text) to authenticated;
grant execute on function public.set_asset_status(uuid,public.asset_status,text) to authenticated;

insert into public.asset_categories(name) values ('Laptop'),('Monitor'),('Mobile Phone'),('Network'),('Furniture'),('Peripheral') on conflict do nothing;
insert into public.locations(code,name) values ('JKT','Jakarta Office'),('BDG','Bandung Office'),('REM','Remote Employee'),('STO','IT Storage') on conflict do nothing;
insert into public.vendors(name) values ('PT Dell Indonesia'),('Apple Authorized Reseller'),('Samsung Business') on conflict do nothing;
