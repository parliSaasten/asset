-- Optional DEV sample data. Run AFTER 001 + 002 migrations.
-- It targets only the migration-created default organization.
with org as (select id from public.organizations where id='00000000-0000-0000-0000-000000000001')
insert into public.employees(organization_id,employee_code,full_name,email,department,title)
select org.id,v.code,v.full_name,v.email,v.department,v.title from org cross join (values
('EMP-001','Andi Pratama','andi@company.co.id','Sales','Account Executive'),
('EMP-002','Budi Santoso','budi@company.co.id','Marketing','Marketing Specialist'),
('EMP-003','Rina Anggraini','rina@company.co.id','HR','People Operations')) as v(code,full_name,email,department,title)
on conflict do nothing;
