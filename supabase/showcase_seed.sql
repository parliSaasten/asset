-- AssetFlow Showcase Seed
-- ------------------------------------------------------------
-- PURPOSE: sales/demo workspace only.
-- RUN AFTER: 001_assetflow.sql and 002_saas_multitenant.sql.
-- WARNING: this script refreshes data inside the migration-created
-- default organization (00000000-0000-0000-0000-000000000001).
-- Do NOT run it against a tenant containing real customer data.

begin;

do $$
declare v_org uuid := '00000000-0000-0000-0000-000000000001';
begin
  -- Clean demo operational data in dependency order.
  delete from public.inventory_movements where organization_id=v_org;
  delete from public.asset_attachments where organization_id=v_org;
  delete from public.notifications where organization_id=v_org;
  delete from public.asset_requests where organization_id=v_org;
  delete from public.maintenance_tickets where organization_id=v_org;
  delete from public.asset_assignments where organization_id=v_org;
  delete from public.asset_events where organization_id=v_org;
  delete from public.audit_logs where organization_id=v_org;
  delete from public.inventory_items where organization_id=v_org;
  delete from public.assets where organization_id=v_org;
  delete from public.employees where organization_id=v_org;
  delete from public.asset_categories where organization_id=v_org;
  delete from public.locations where organization_id=v_org;
  delete from public.vendors where organization_id=v_org;
end $$;

update public.organizations
set name='Nusantara Digital Group', slug='nusantara-digital-group', asset_prefix='AST',
    plan='business', subscription_status='active', asset_limit=5000, user_limit=75,
    primary_color='#3467f6'
where id='00000000-0000-0000-0000-000000000001';

-- Master data
insert into public.asset_categories(organization_id,name) values
('00000000-0000-0000-0000-000000000001','Laptop'),
('00000000-0000-0000-0000-000000000001','Monitor'),
('00000000-0000-0000-0000-000000000001','Mobile Phone'),
('00000000-0000-0000-0000-000000000001','Tablet'),
('00000000-0000-0000-0000-000000000001','Network'),
('00000000-0000-0000-0000-000000000001','Furniture'),
('00000000-0000-0000-0000-000000000001','Peripheral'),
('00000000-0000-0000-0000-000000000001','Audio Visual');

insert into public.locations(organization_id,code,name) values
('00000000-0000-0000-0000-000000000001','JKT-HQ','Jakarta HQ'),
('00000000-0000-0000-0000-000000000001','BDG','Bandung Collaboration Hub'),
('00000000-0000-0000-0000-000000000001','SBY','Surabaya Branch'),
('00000000-0000-0000-0000-000000000001','REM','Remote Employee'),
('00000000-0000-0000-0000-000000000001','STO','IT Storage & Staging'),
('00000000-0000-0000-0000-000000000001','DC1','Primary Data Center');

insert into public.vendors(organization_id,name,email,phone) values
('00000000-0000-0000-0000-000000000001','PT Mitra Digital Prima','enterprise@mitradigital.example','+62 21 5550 1101'),
('00000000-0000-0000-0000-000000000001','PT Dell Indonesia','business@dell.example','+62 21 5550 1102'),
('00000000-0000-0000-0000-000000000001','PT Lenovo Indonesia','commercial@lenovo.example','+62 21 5550 1103'),
('00000000-0000-0000-0000-000000000001','Samsung Business Indonesia','b2b@samsung.example','+62 21 5550 1104'),
('00000000-0000-0000-0000-000000000001','PT Peripheral Solusi Indonesia','corporate@peripheral.example','+62 21 5550 1105'),
('00000000-0000-0000-0000-000000000001','PT Ruang Kerja Nusantara','project@ruangkerja.example','+62 21 5550 1106'),
('00000000-0000-0000-0000-000000000001','PT Infrastruktur Digital Asia','network@infra-asia.example','+62 21 5550 1107'),
('00000000-0000-0000-0000-000000000001','PT Solusi Jaringan Enterprise','enterprise@solusijaringan.example','+62 21 5550 1108'),
('00000000-0000-0000-0000-000000000001','PT Visual Media Integrasi','sales@visualmedia.example','+62 21 5550 1109');

insert into public.employees(organization_id,employee_code,full_name,email,department,title) values
('00000000-0000-0000-0000-000000000001','EMP-001','Raka Wijaya','raka.wijaya@nusantaradigital.example','IT & Security','IT Asset Lead'),
('00000000-0000-0000-0000-000000000001','EMP-002','Andi Pratama','andi.pratama@nusantaradigital.example','Sales','Enterprise Account Executive'),
('00000000-0000-0000-0000-000000000001','EMP-003','Budi Santoso','budi.santoso@nusantaradigital.example','Marketing','Growth Marketing Specialist'),
('00000000-0000-0000-0000-000000000001','EMP-004','Rina Anggraini','rina.anggraini@nusantaradigital.example','People','People Operations Manager'),
('00000000-0000-0000-0000-000000000001','EMP-005','Dimas Putra','dimas.putra@nusantaradigital.example','Engineering','Senior Software Engineer'),
('00000000-0000-0000-0000-000000000001','EMP-006','Nadia Maharani','nadia.maharani@nusantaradigital.example','Finance','Finance Business Partner'),
('00000000-0000-0000-0000-000000000001','EMP-007','Fajar Ramadhan','fajar.ramadhan@nusantaradigital.example','Operations','Operations Manager'),
('00000000-0000-0000-0000-000000000001','EMP-008','Sinta Lestari','sinta.lestari@nusantaradigital.example','Customer Success','Customer Success Manager'),
('00000000-0000-0000-0000-000000000001','EMP-009','Arief Nugroho','arief.nugroho@nusantaradigital.example','Engineering','Engineering Manager'),
('00000000-0000-0000-0000-000000000001','EMP-010','Maya Permata','maya.permata@nusantaradigital.example','Product','Product Manager'),
('00000000-0000-0000-0000-000000000001','EMP-011','Rizky Hidayat','rizky.hidayat@nusantaradigital.example','Sales','Sales Development Representative'),
('00000000-0000-0000-0000-000000000001','EMP-012','Putri Ananda','putri.ananda@nusantaradigital.example','Legal','Legal Counsel'),
('00000000-0000-0000-0000-000000000001','EMP-013','Kevin Surya','kevin.surya@nusantaradigital.example','Engineering','QA Automation Engineer'),
('00000000-0000-0000-0000-000000000001','EMP-014','Aulia Rahman','aulia.rahman@nusantaradigital.example','Procurement','Procurement Specialist'),
('00000000-0000-0000-0000-000000000001','EMP-015','Citra Dewi','citra.dewi@nusantaradigital.example','Marketing','Brand Manager'),
('00000000-0000-0000-0000-000000000001','EMP-016','Bagas Saputra','bagas.saputra@nusantaradigital.example','IT & Security','IT Support Engineer'),
('00000000-0000-0000-0000-000000000001','EMP-017','Nabila Khairunnisa','nabila.k@nusantaradigital.example','Finance','Senior Accountant'),
('00000000-0000-0000-0000-000000000001','EMP-018','Yoga Prasetyo','yoga.prasetyo@nusantaradigital.example','Operations','Facilities Coordinator'),
('00000000-0000-0000-0000-000000000001','EMP-019','Farah Amalia','farah.amalia@nusantaradigital.example','People','Talent Acquisition Partner'),
('00000000-0000-0000-0000-000000000001','EMP-020','Reza Maulana','reza.maulana@nusantaradigital.example','Product','Product Designer'),
('00000000-0000-0000-0000-000000000001','EMP-021','Intan Safitri','intan.safitri@nusantaradigital.example','Customer Success','Implementation Consultant'),
('00000000-0000-0000-0000-000000000001','EMP-022','Aditya Kurniawan','aditya.k@nusantaradigital.example','Sales','Solution Consultant'),
('00000000-0000-0000-0000-000000000001','EMP-023','Laras Wulandari','laras.w@nusantaradigital.example','Data','Data Analyst'),
('00000000-0000-0000-0000-000000000001','EMP-024','Galih Setiawan','galih.setiawan@nusantaradigital.example','IT & Security','Security Analyst');

-- 84 serialized assets with a deliberately useful lifecycle mix:
-- 60 assigned, 15 available, 4 maintenance, 4 retired, 1 lost.
with blueprint(ord,name,brand,model,category_name,vendor_name,price,serial_prefix,statuses,infra_location) as (
  values
  (1,'MacBook Pro 14 M3','Apple','MacBook Pro 14','Laptop','PT Mitra Digital Prima',32000000,'MBP',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','maintenance'],'Jakarta HQ'),
  (2,'Dell Latitude 7440','Dell','Latitude 7440','Laptop','PT Dell Indonesia',20000000,'DLL',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','available','available','retired'],'Jakarta HQ'),
  (3,'Lenovo ThinkPad X1 Carbon','Lenovo','X1 Carbon Gen 12','Laptop','PT Lenovo Indonesia',24500000,'LNV',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','lost'],'Jakarta HQ'),
  (4,'Samsung ViewFinity 27','Samsung','S6 27','Monitor','Samsung Business Indonesia',5400000,'SAM',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','available','maintenance'],'Jakarta HQ'),
  (5,'iPhone 15','Apple','iPhone 15 128GB','Mobile Phone','PT Mitra Digital Prima',16000000,'IPH',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','available'],'Jakarta HQ'),
  (6,'iPad Air M2','Apple','iPad Air 11-inch','Tablet','PT Mitra Digital Prima',11500000,'IPD',array['assigned','assigned','assigned','available'],'Jakarta HQ'),
  (7,'Logitech MX Master 3S','Logitech','MX Master 3S','Peripheral','PT Peripheral Solusi Indonesia',1650000,'LOG',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','assigned','available','available'],'Jakarta HQ'),
  (8,'Ergo Pro Mesh Chair','ErgoWork','Pro Mesh V2','Furniture','PT Ruang Kerja Nusantara',4200000,'CHR',array['assigned','assigned','assigned','assigned','assigned','assigned','assigned','retired'],'Jakarta HQ'),
  (9,'UniFi U6 Pro Access Point','Ubiquiti','U6 Pro','Network','PT Infrastruktur Digital Asia',3100000,'U6P',array['available','available','available','available','maintenance','retired'],'Jakarta HQ'),
  (10,'Cisco Catalyst 9200L','Cisco','C9200L-24P','Network','PT Solusi Jaringan Enterprise',32000000,'CSC',array['available','available','retired'],'Primary Data Center'),
  (11,'Epson EB-L260F Projector','Epson','EB-L260F','Audio Visual','PT Visual Media Integrasi',17500000,'EPS',array['available','available','maintenance'],'Jakarta HQ')
), expanded as (
  select b.*, s.local_idx, s.status,
         row_number() over(order by b.ord,s.local_idx)::int as seq
  from blueprint b
  cross join lateral unnest(b.statuses) with ordinality as s(status,local_idx)
), prepared as (
  select e.*,
         (current_date - (110 + ((e.seq*17 + e.ord*41) % 820)))::date as purchase_date,
         case when e.status='assigned' then 'EMP-'||lpad((((e.seq + e.ord*3) % 24)+1)::text,3,'0') else null end as employee_code
  from expanded e
)
insert into public.assets(
  organization_id,asset_tag,name,serial_number,brand,model,status,condition,category_id,location_id,vendor_id,assigned_to,purchase_date,purchase_price,warranty_until,po_number,notes,created_at,updated_at
)
select
  '00000000-0000-0000-0000-000000000001',
  'AST-'||lpad((1000+p.seq)::text,6,'0'), p.name,
  p.serial_prefix||lpad((26000+p.seq)::text,7,'0'), p.brand,p.model,p.status::public.asset_status,
  case when p.status='maintenance' then 'repair'::public.asset_condition
       when p.status='retired' then 'fair'::public.asset_condition
       when p.seq%13=0 then 'fair'::public.asset_condition
       when p.purchase_date > current_date-140 then 'new'::public.asset_condition
       else 'good'::public.asset_condition end,
  c.id,
  case when p.status in ('available','maintenance','retired','lost') and p.category_name not in ('Network','Audio Visual') then sto.id
       when p.category_name='Network' and p.infra_location='Primary Data Center' then dc.id
       when p.category_name='Network' then jkt.id
       when p.category_name='Audio Visual' then jkt.id
       when p.seq%8=0 then rem.id when p.seq%6=0 then bdg.id when p.seq%9=0 then sby.id else jkt.id end,
  v.id, emp.id, p.purchase_date, p.price + ((p.local_idx-1)%3)*250000,
  case when p.seq in (2,7,14,25,38,55,73) then current_date + (22 + (p.seq%6)*11)
       when p.category_name='Mobile Phone' then (p.purchase_date + interval '1 year')::date
       else (p.purchase_date + interval '3 years')::date end,
  'PO-'||extract(year from p.purchase_date)::int||'-'||lpad((120+p.seq)::text,5,'0'),
  case when p.status='maintenance' then 'Device currently under vendor service.'
       when p.status='lost' then 'Missing asset under investigation; incident ticket opened.'
       when p.status='retired' then 'Retired after lifecycle review; pending disposal documentation.'
       when p.seq=1 then 'Executive-grade device. Includes charger, sleeve, and signed handover form.' end,
  now()-(110 + ((p.seq*17+p.ord*41)%820))*interval '1 day',
  now()-((p.seq*3)%38)*interval '1 day'
from prepared p
join public.asset_categories c on c.organization_id='00000000-0000-0000-0000-000000000001' and c.name=p.category_name
join public.vendors v on v.organization_id='00000000-0000-0000-0000-000000000001' and v.name=p.vendor_name
left join public.employees emp on emp.organization_id='00000000-0000-0000-0000-000000000001' and emp.employee_code=p.employee_code
join public.locations jkt on jkt.organization_id='00000000-0000-0000-0000-000000000001' and jkt.code='JKT-HQ'
join public.locations bdg on bdg.organization_id='00000000-0000-0000-0000-000000000001' and bdg.code='BDG'
join public.locations sby on sby.organization_id='00000000-0000-0000-0000-000000000001' and sby.code='SBY'
join public.locations rem on rem.organization_id='00000000-0000-0000-0000-000000000001' and rem.code='REM'
join public.locations sto on sto.organization_id='00000000-0000-0000-0000-000000000001' and sto.code='STO'
join public.locations dc on dc.organization_id='00000000-0000-0000-0000-000000000001' and dc.code='DC1';

-- Keep generated numbering ahead of the showcase identifiers.
select setval('public.asset_tag_seq',1084,true);
select setval('public.request_no_seq',141,true);
select setval('public.maintenance_no_seq',91,true);

-- Current custody records for assigned assets.
insert into public.asset_assignments(organization_id,asset_id,employee_id,condition_out,assigned_at,notes)
select a.organization_id,a.id,a.assigned_to,'good',greatest(a.created_at + interval '14 days', now()-interval '260 days'),'Showcase active custody record'
from public.assets a
where a.organization_id='00000000-0000-0000-0000-000000000001' and a.status='assigned' and a.assigned_to is not null;

-- Lifecycle events for every asset plus its current state.
insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,employee_id,notes,created_at)
select a.organization_id,a.id,'registered',null,'available',null,'Asset registered from procurement receiving.',a.created_at
from public.assets a where a.organization_id='00000000-0000-0000-0000-000000000001';

insert into public.asset_events(organization_id,asset_id,event_type,from_status,to_status,employee_id,notes,created_at)
select a.organization_id,a.id,
       case when a.status='maintenance' then 'maintenance_started' when a.status='assigned' then 'assigned' else 'status_changed' end,
       'available',a.status,a.assigned_to,
       case when a.status='assigned' then 'Employee handover completed and custody acknowledged.'
            when a.status='maintenance' then 'Service ticket opened after technical inspection.'
            when a.status='lost' then 'Asset marked missing after incident escalation.'
            when a.status='retired' then 'Asset retired after lifecycle review.' else 'Asset state updated.' end,
       a.updated_at
from public.assets a
where a.organization_id='00000000-0000-0000-0000-000000000001' and a.status<>'available';

-- Requests
with r(request_no,employee_code,category_name,item,justification,priority,status,days_needed,fulfilled_tag,days_ago) as (values
('REQ-000141','EMP-005','Laptop','Developer laptop — 32 GB RAM / 1 TB SSD','Existing laptop is approaching four years and build times are affecting delivery throughput.','high','submitted',8,null,1),
('REQ-000140','EMP-020','Monitor','27-inch QHD design monitor','Dedicated color-accurate display for design handoff and prototype review.','medium','submitted',12,null,2),
('REQ-000139','EMP-013','Mobile Phone','iOS test device','Required for mobile regression testing across supported iOS versions.','medium','submitted',15,null,3),
('REQ-000138','EMP-022','Tablet','Presentation tablet','Customer workshop, whiteboarding, and solution demo use.','low','submitted',20,null,4),
('REQ-000137','EMP-008','Laptop','Customer-success laptop','Replacement due to battery health below 70% and repeated service incidents.','high','approved',5,null,5),
('REQ-000136','EMP-015','Mobile Phone','Campaign content phone','Short-form content production and social media publishing.','medium','approved',9,null,6),
('REQ-000135','EMP-023','Monitor','Data analytics monitor','Second monitor requested for dashboard development and data validation.','medium','approved',10,null,8),
('REQ-000134','EMP-002','Laptop','Enterprise sales laptop','Refresh completed according to executive sales hardware standard.','high','fulfilled',null,'AST-001001',25),
('REQ-000133','EMP-011','Mobile Phone','Business mobile device','Customer call and authentication requirement for field sales activity.','medium','fulfilled',null,'AST-001043',32),
('REQ-000132','EMP-010','Tablet','Product discovery tablet','Research interviews and workshop facilitation.','low','fulfilled',null,'AST-001051',40),
('REQ-000131','EMP-007','Laptop','Spare operations laptop','Request superseded by pooled spare-device policy.','low','rejected',null,null,46),
('REQ-000130','EMP-019','Monitor','Recruitment interview monitor','No longer required after workspace reconfiguration.','low','cancelled',null,null,52)
)
insert into public.asset_requests(organization_id,request_no,requester_id,category_id,requested_asset_name,justification,priority,status,needed_by,fulfilled_asset_id,created_at)
select '00000000-0000-0000-0000-000000000001',r.request_no,e.id,c.id,r.item,r.justification,r.priority::public.priority_level,r.status::public.request_status,
       case when r.days_needed is null then null else current_date+r.days_needed end,
       a.id,now()-r.days_ago*interval '1 day'
from r
join public.employees e on e.organization_id='00000000-0000-0000-0000-000000000001' and e.employee_code=r.employee_code
left join public.asset_categories c on c.organization_id='00000000-0000-0000-0000-000000000001' and c.name=r.category_name
left join public.assets a on a.organization_id='00000000-0000-0000-0000-000000000001' and a.asset_tag=r.fulfilled_tag;

-- Maintenance
with m(ticket_no,asset_tag,title,description,priority,status,vendor_name,estimate,actual,days_ago,complete_days) as (values
('MNT-000091','AST-001010','Battery service recommended','Battery health below service threshold after diagnostics.','high','diagnosis','PT Mitra Digital Prima',2450000,null,1,null),
('MNT-000090','AST-001042','Display panel flickering','Intermittent horizontal flicker appears after approximately 20 minutes.','high','in_repair','Samsung Business Indonesia',850000,null,2,null),
('MNT-000089','AST-001077','PoE instability','Access point drops power intermittently during peak utilization.','critical','waiting_approval','PT Infrastruktur Digital Asia',1650000,null,3,null),
('MNT-000088','AST-001084','Projector laser module inspection','Brightness degradation reported by facilities team.','medium','open','PT Visual Media Integrasi',3250000,null,4,null),
('MNT-000087','AST-001001','Keyboard top-case replacement','Several keys intermittently failed during normal use.','medium','completed','PT Mitra Digital Prima',1200000,1100000,49,45),
('MNT-000086','AST-001018','USB-C charging port service','Loose charging connection; port assembly cleaned and replaced.','medium','completed','PT Dell Indonesia',950000,875000,76,72),
('MNT-000085','AST-001034','Monitor stand replacement','Stand hinge was loose and replaced under vendor warranty.','low','completed','Samsung Business Indonesia',450000,0,95,91),
('MNT-000084','AST-001047','Battery replacement','Battery replaced after capacity degradation.','medium','completed','PT Mitra Digital Prima',1600000,1550000,120,116),
('MNT-000083','AST-001058','Scroll wheel cleaning','Preventive cleaning and switch inspection.','low','completed','PT Peripheral Solusi Indonesia',150000,125000,138,136)
)
insert into public.maintenance_tickets(organization_id,ticket_no,asset_id,title,description,priority,status,vendor_id,estimated_cost,actual_cost,created_at,completed_at)
select '00000000-0000-0000-0000-000000000001',m.ticket_no,a.id,m.title,m.description,m.priority::public.priority_level,m.status::public.maintenance_status,v.id,m.estimate,m.actual,
       now()-m.days_ago*interval '1 day',case when m.complete_days is null then null else now()-m.complete_days*interval '1 day' end
from m
join public.assets a on a.organization_id='00000000-0000-0000-0000-000000000001' and a.asset_tag=m.asset_tag
left join public.vendors v on v.organization_id='00000000-0000-0000-0000-000000000001' and v.name=m.vendor_name;

-- Consumables and spare stock
with i(sku,name,unit,qty,reorder,cost,location_code,vendor_name) as (values
('CAB-HDMI-2M','HDMI Cable 2m','pcs',7,12,85000,'STO','PT Visual Media Integrasi'),
('ADP-USBC-HDMI','USB-C to HDMI Adapter','pcs',18,8,325000,'STO','PT Peripheral Solusi Indonesia'),
('MOUSE-WL-BASIC','Wireless Mouse','pcs',22,10,190000,'STO','PT Peripheral Solusi Indonesia'),
('KEYB-WL-COMPACT','Wireless Compact Keyboard','pcs',6,8,425000,'STO','PT Peripheral Solusi Indonesia'),
('HEADSET-USB','USB Conference Headset','pcs',9,10,675000,'STO','PT Peripheral Solusi Indonesia'),
('CAB-LAN-CAT6','CAT6 Patch Cable 3m','pcs',31,15,58000,'DC1','PT Infrastruktur Digital Asia'),
('ADP-USBC-65W','USB-C 65W Power Adapter','pcs',5,8,780000,'STO','PT Mitra Digital Prima'),
('BAT-UPS-12V','UPS Replacement Battery 12V','pcs',3,4,620000,'DC1','PT Infrastruktur Digital Asia'),
('DOCK-USBC','USB-C Docking Station','pcs',11,6,1850000,'STO','PT Dell Indonesia'),
('LABEL-ASSET-50','Asset Label Roll 50x25mm','roll',14,5,145000,'STO',null),
('CLEAN-SCREEN','Screen Cleaning Kit','set',27,10,75000,'STO',null),
('CABLE-TIE-200','Reusable Cable Tie Pack','pack',4,6,95000,'DC1',null),
('WEBCAM-FHD','Full HD USB Webcam','pcs',13,5,710000,'STO','PT Peripheral Solusi Indonesia'),
('BAG-LAPTOP-14','14-inch Laptop Sleeve','pcs',16,8,295000,'STO','PT Ruang Kerja Nusantara'),
('SSD-NVME-1TB','NVMe SSD 1TB Spare','pcs',4,5,1450000,'STO','PT Infrastruktur Digital Asia')
)
insert into public.inventory_items(organization_id,sku,name,unit,quantity_on_hand,reorder_level,unit_cost,location_id,vendor_id)
select '00000000-0000-0000-0000-000000000001',i.sku,i.name,i.unit,i.qty,i.reorder,i.cost,l.id,v.id
from i
join public.locations l on l.organization_id='00000000-0000-0000-0000-000000000001' and l.code=i.location_code
left join public.vendors v on v.organization_id='00000000-0000-0000-0000-000000000001' and v.name=i.vendor_name;

-- Audit examples; actor_id intentionally null so this seed does not depend on auth.users.
insert into public.audit_logs(organization_id,entity_type,entity_id,action,metadata,created_at)
select '00000000-0000-0000-0000-000000000001','asset',a.id,'showcase_seed',jsonb_build_object('asset_tag',a.asset_tag,'status',a.status),a.updated_at
from public.assets a
where a.organization_id='00000000-0000-0000-0000-000000000001'
order by a.updated_at desc limit 24;

commit;

-- Expected headline metrics after seeding:
-- assets = 84; assigned = 60; available = 15; maintenance = 4; retired = 4; lost = 1
-- acquisition value ~ IDR 1.23B; requests = 12; maintenance tickets = 9; inventory items = 15
