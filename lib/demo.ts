import type {
  Asset,
  AssetEvent,
  AssetRequest,
  AssignmentRecord,
  Attachment,
  AuditLog,
  Employee,
  InventoryItem,
  Location,
  Lookup,
  MaintenanceTicket,
  Notification,
  Organization,
  Profile,
  Vendor,
} from "@/lib/types";

/**
 * Showcase dataset used when ASSETFLOW_DEMO_MODE=true.
 * The data is deterministic and intentionally rich enough for product demos,
 * screenshots, training, and end-to-end UI testing.
 */
export const demoOrganization: Organization = {
  id: "org-demo",
  name: "Nusantara Digital Group",
  slug: "nusantara-digital-group",
  logo_url: null,
  primary_color: "#3467f6",
  asset_prefix: "AST",
  asset_number_next: 1085,
  asset_number_padding: 6,
  asset_number_mode: "hybrid",
  plan: "business",
  subscription_status: "active",
  trial_ends_at: null,
  asset_limit: 5000,
  user_limit: 75,
};

export const demoProfile: Profile = {
  id: "demo-admin",
  full_name: "Raka Wijaya",
  email: "admin@assetflow.local",
  role: "super_admin",
  department: "IT & Security",
  active: true,
  organization_id: demoOrganization.id,
  organization_name: demoOrganization.name,
  organization_slug: demoOrganization.slug,
  plan: demoOrganization.plan,
  employee_id: "emp-1",
  employee_name: "Raka Wijaya",
};

export const demoEmployees: Employee[] = [
  ["emp-1", "EMP-001", "Raka Wijaya", "raka.wijaya@nusantaradigital.example", "IT & Security", "IT Asset Lead"],
  ["emp-2", "EMP-002", "Andi Pratama", "andi.pratama@nusantaradigital.example", "Sales", "Enterprise Account Executive"],
  ["emp-3", "EMP-003", "Budi Santoso", "budi.santoso@nusantaradigital.example", "Marketing", "Growth Marketing Specialist"],
  ["emp-4", "EMP-004", "Rina Anggraini", "rina.anggraini@nusantaradigital.example", "People", "People Operations Manager"],
  ["emp-5", "EMP-005", "Dimas Putra", "dimas.putra@nusantaradigital.example", "Engineering", "Senior Software Engineer"],
  ["emp-6", "EMP-006", "Nadia Maharani", "nadia.maharani@nusantaradigital.example", "Finance", "Finance Business Partner"],
  ["emp-7", "EMP-007", "Fajar Ramadhan", "fajar.ramadhan@nusantaradigital.example", "Operations", "Operations Manager"],
  ["emp-8", "EMP-008", "Sinta Lestari", "sinta.lestari@nusantaradigital.example", "Customer Success", "Customer Success Manager"],
  ["emp-9", "EMP-009", "Arief Nugroho", "arief.nugroho@nusantaradigital.example", "Engineering", "Engineering Manager"],
  ["emp-10", "EMP-010", "Maya Permata", "maya.permata@nusantaradigital.example", "Product", "Product Manager"],
  ["emp-11", "EMP-011", "Rizky Hidayat", "rizky.hidayat@nusantaradigital.example", "Sales", "Sales Development Representative"],
  ["emp-12", "EMP-012", "Putri Ananda", "putri.ananda@nusantaradigital.example", "Legal", "Legal Counsel"],
  ["emp-13", "EMP-013", "Kevin Surya", "kevin.surya@nusantaradigital.example", "Engineering", "QA Automation Engineer"],
  ["emp-14", "EMP-014", "Aulia Rahman", "aulia.rahman@nusantaradigital.example", "Procurement", "Procurement Specialist"],
  ["emp-15", "EMP-015", "Citra Dewi", "citra.dewi@nusantaradigital.example", "Marketing", "Brand Manager"],
  ["emp-16", "EMP-016", "Bagas Saputra", "bagas.saputra@nusantaradigital.example", "IT & Security", "IT Support Engineer"],
  ["emp-17", "EMP-017", "Nabila Khairunnisa", "nabila.k@nusantaradigital.example", "Finance", "Senior Accountant"],
  ["emp-18", "EMP-018", "Yoga Prasetyo", "yoga.prasetyo@nusantaradigital.example", "Operations", "Facilities Coordinator"],
  ["emp-19", "EMP-019", "Farah Amalia", "farah.amalia@nusantaradigital.example", "People", "Talent Acquisition Partner"],
  ["emp-20", "EMP-020", "Reza Maulana", "reza.maulana@nusantaradigital.example", "Product", "Product Designer"],
  ["emp-21", "EMP-021", "Intan Safitri", "intan.safitri@nusantaradigital.example", "Customer Success", "Implementation Consultant"],
  ["emp-22", "EMP-022", "Aditya Kurniawan", "aditya.k@nusantaradigital.example", "Sales", "Solution Consultant"],
  ["emp-23", "EMP-023", "Laras Wulandari", "laras.w@nusantaradigital.example", "Data", "Data Analyst"],
  ["emp-24", "EMP-024", "Galih Setiawan", "galih.setiawan@nusantaradigital.example", "IT & Security", "Security Analyst"],
].map(([id, employee_code, full_name, email, department, title]) => ({ id, employee_code, full_name, email, department, title, active: true })) as Employee[];

export const demoProfiles: Profile[] = [
  { ...demoProfile },
  { id: "demo-asset-admin", full_name: "Bagas Saputra", email: "bagas.saputra@nusantaradigital.example", role: "asset_admin", department: "IT & Security", active: true, organization_id: demoOrganization.id, organization_name: demoOrganization.name, plan: demoOrganization.plan, employee_id: "emp-16", employee_name: "Bagas Saputra" },
  { id: "demo-procurement", full_name: "Aulia Rahman", email: "aulia.rahman@nusantaradigital.example", role: "asset_admin", department: "Procurement", active: true, organization_id: demoOrganization.id, organization_name: demoOrganization.name, plan: demoOrganization.plan, employee_id: "emp-14", employee_name: "Aulia Rahman" },
  { id: "demo-viewer-finance", full_name: "Nadia Maharani", email: "nadia.maharani@nusantaradigital.example", role: "viewer", department: "Finance", active: true, organization_id: demoOrganization.id, organization_name: demoOrganization.name, plan: demoOrganization.plan, employee_id: "emp-6", employee_name: "Nadia Maharani" },
  { id: "demo-viewer-ops", full_name: "Fajar Ramadhan", email: "fajar.ramadhan@nusantaradigital.example", role: "viewer", department: "Operations", active: true, organization_id: demoOrganization.id, organization_name: demoOrganization.name, plan: demoOrganization.plan, employee_id: "emp-7", employee_name: "Fajar Ramadhan" },
  { id: "demo-disabled", full_name: "Former Contractor", email: "former.contractor@nusantaradigital.example", role: "viewer", department: "Engineering", active: false, organization_id: demoOrganization.id, organization_name: demoOrganization.name, plan: demoOrganization.plan, employee_id: null, employee_name: null },
];

export const demoCategories: Lookup[] = [
  { id: "cat-laptop", name: "Laptop" },
  { id: "cat-monitor", name: "Monitor" },
  { id: "cat-mobile", name: "Mobile Phone" },
  { id: "cat-tablet", name: "Tablet" },
  { id: "cat-network", name: "Network" },
  { id: "cat-furniture", name: "Furniture" },
  { id: "cat-peripheral", name: "Peripheral" },
  { id: "cat-av", name: "Audio Visual" },
];

export const demoLocations: Location[] = [
  { id: "loc-jkt", code: "JKT-HQ", name: "Jakarta HQ" },
  { id: "loc-bdg", code: "BDG", name: "Bandung Collaboration Hub" },
  { id: "loc-sby", code: "SBY", name: "Surabaya Branch" },
  { id: "loc-remote", code: "REM", name: "Remote Employee" },
  { id: "loc-storage", code: "STO", name: "IT Storage & Staging" },
  { id: "loc-dc", code: "DC1", name: "Primary Data Center" },
];

export const demoVendors: Vendor[] = [
  { id: "ven-apple", name: "PT Mitra Digital Prima", email: "enterprise@mitradigital.example", phone: "+62 21 5550 1101" },
  { id: "ven-dell", name: "PT Dell Indonesia", email: "business@dell.example", phone: "+62 21 5550 1102" },
  { id: "ven-lenovo", name: "PT Lenovo Indonesia", email: "commercial@lenovo.example", phone: "+62 21 5550 1103" },
  { id: "ven-samsung", name: "Samsung Business Indonesia", email: "b2b@samsung.example", phone: "+62 21 5550 1104" },
  { id: "ven-logitech", name: "PT Peripheral Solusi Indonesia", email: "corporate@peripheral.example", phone: "+62 21 5550 1105" },
  { id: "ven-furnish", name: "PT Ruang Kerja Nusantara", email: "project@ruangkerja.example", phone: "+62 21 5550 1106" },
  { id: "ven-network", name: "PT Infrastruktur Digital Asia", email: "network@infra-asia.example", phone: "+62 21 5550 1107" },
  { id: "ven-cisco", name: "PT Solusi Jaringan Enterprise", email: "enterprise@solusijaringan.example", phone: "+62 21 5550 1108" },
  { id: "ven-av", name: "PT Visual Media Integrasi", email: "sales@visualmedia.example", phone: "+62 21 5550 1109" },
];

const now = new Date();
const ago = (days: number) => new Date(now.getTime() - days * 86400000).toISOString();
const inDays = (days: number) => new Date(now.getTime() + days * 86400000).toISOString().slice(0, 10);
const dateAgo = (days: number) => new Date(now.getTime() - days * 86400000).toISOString().slice(0, 10);
const addYears = (value: string, years: number) => {
  const date = new Date(`${value}T00:00:00`);
  date.setFullYear(date.getFullYear() + years);
  return date.toISOString().slice(0, 10);
};
const pad = (value: number, digits = 5) => String(value).padStart(digits, "0");

const employeeLocation = (employeeIndex: number) => {
  if (employeeIndex % 8 === 0) return demoLocations.find((l) => l.id === "loc-remote")!;
  if (employeeIndex % 6 === 0) return demoLocations.find((l) => l.id === "loc-bdg")!;
  if (employeeIndex % 9 === 0) return demoLocations.find((l) => l.id === "loc-sby")!;
  return demoLocations.find((l) => l.id === "loc-jkt")!;
};

type Blueprint = {
  name: string;
  brand: string;
  model: string;
  categoryId: string;
  vendorId: string;
  price: number;
  serialPrefix: string;
  statuses: Asset["status"][];
  infraLocationId?: string;
};

const blueprints: Blueprint[] = [
  { name: "MacBook Pro 14 M3", brand: "Apple", model: "MacBook Pro 14", categoryId: "cat-laptop", vendorId: "ven-apple", price: 32_000_000, serialPrefix: "MBP", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","maintenance"] },
  { name: "Dell Latitude 7440", brand: "Dell", model: "Latitude 7440", categoryId: "cat-laptop", vendorId: "ven-dell", price: 20_000_000, serialPrefix: "DLL", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","available","available","retired"] },
  { name: "Lenovo ThinkPad X1 Carbon", brand: "Lenovo", model: "X1 Carbon Gen 12", categoryId: "cat-laptop", vendorId: "ven-lenovo", price: 24_500_000, serialPrefix: "LNV", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","lost"] },
  { name: "Samsung ViewFinity 27", brand: "Samsung", model: "S6 27", categoryId: "cat-monitor", vendorId: "ven-samsung", price: 5_400_000, serialPrefix: "SAM", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","available","maintenance"] },
  { name: "iPhone 15", brand: "Apple", model: "iPhone 15 128GB", categoryId: "cat-mobile", vendorId: "ven-apple", price: 16_000_000, serialPrefix: "IPH", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","available"] },
  { name: "iPad Air M2", brand: "Apple", model: "iPad Air 11-inch", categoryId: "cat-tablet", vendorId: "ven-apple", price: 11_500_000, serialPrefix: "IPD", statuses: ["assigned","assigned","assigned","available"] },
  { name: "Logitech MX Master 3S", brand: "Logitech", model: "MX Master 3S", categoryId: "cat-peripheral", vendorId: "ven-logitech", price: 1_650_000, serialPrefix: "LOG", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","assigned","available","available"] },
  { name: "Ergo Pro Mesh Chair", brand: "ErgoWork", model: "Pro Mesh V2", categoryId: "cat-furniture", vendorId: "ven-furnish", price: 4_200_000, serialPrefix: "CHR", statuses: ["assigned","assigned","assigned","assigned","assigned","assigned","assigned","retired"] },
  { name: "UniFi U6 Pro Access Point", brand: "Ubiquiti", model: "U6 Pro", categoryId: "cat-network", vendorId: "ven-network", price: 3_100_000, serialPrefix: "U6P", statuses: ["available","available","available","available","maintenance","retired"], infraLocationId: "loc-jkt" },
  { name: "Cisco Catalyst 9200L", brand: "Cisco", model: "C9200L-24P", categoryId: "cat-network", vendorId: "ven-cisco", price: 32_000_000, serialPrefix: "CSC", statuses: ["available","available","retired"], infraLocationId: "loc-dc" },
  { name: "Epson EB-L260F Projector", brand: "Epson", model: "EB-L260F", categoryId: "cat-av", vendorId: "ven-av", price: 17_500_000, serialPrefix: "EPS", statuses: ["available","available","maintenance"], infraLocationId: "loc-jkt" },
];

let assetCounter = 0;
export const demoAssets: Asset[] = blueprints.flatMap((blueprint, blueprintIndex) => blueprint.statuses.map((status, localIndex) => {
  assetCounter += 1;
  const id = `ast-${assetCounter}`;
  const employeeIndex = ((assetCounter + blueprintIndex * 3) % demoEmployees.length);
  const employee = status === "assigned" ? demoEmployees[employeeIndex] : null;
  const location = blueprint.infraLocationId
    ? demoLocations.find((item) => item.id === blueprint.infraLocationId)!
    : employee
      ? employeeLocation(employeeIndex)
      : demoLocations.find((item) => item.id === "loc-storage")!;
  const vendor = demoVendors.find((item) => item.id === blueprint.vendorId)!;
  const purchaseDaysAgo = 110 + ((assetCounter * 17 + blueprintIndex * 41) % 820);
  const purchaseDate = dateAgo(purchaseDaysAgo);
  const soonWarrantyIndexes = new Set([2, 7, 14, 25, 38, 55, 73]);
  const warrantyUntil = soonWarrantyIndexes.has(assetCounter) ? inDays(22 + (assetCounter % 6) * 11) : addYears(purchaseDate, blueprint.categoryId === "cat-mobile" ? 1 : 3);
  const condition: Asset["condition"] = status === "maintenance" ? "repair" : status === "retired" ? "fair" : status === "lost" ? "good" : assetCounter % 13 === 0 ? "fair" : purchaseDaysAgo < 140 ? "new" : "good";
  const note = status === "maintenance" ? "Device currently under vendor service." : status === "lost" ? "Missing asset under investigation; incident ticket opened." : status === "retired" ? "Retired after lifecycle review; pending disposal documentation." : assetCounter === 1 ? "Executive-grade device. Includes charger, sleeve, and signed handover form." : null;
  return {
    id,
    asset_tag: `AST-${String(1000 + assetCounter).padStart(6, "0")}`,
    name: blueprint.name,
    serial_number: `${blueprint.serialPrefix}${pad(26000 + assetCounter, 7)}`,
    brand: blueprint.brand,
    model: blueprint.model,
    status,
    condition,
    category_id: blueprint.categoryId,
    category_name: demoCategories.find((item) => item.id === blueprint.categoryId)?.name ?? null,
    location_id: location.id,
    location_name: location.name,
    vendor_id: vendor.id,
    vendor_name: vendor.name,
    assigned_to: employee?.id ?? null,
    employee_name: employee?.full_name ?? null,
    employee_email: employee?.email ?? null,
    purchase_date: purchaseDate,
    purchase_price: blueprint.price + (localIndex % 3) * 250_000,
    warranty_until: warrantyUntil,
    po_number: `PO-${new Date(purchaseDate).getFullYear()}-${pad(120 + assetCounter, 5)}`,
    notes: note,
    created_at: ago(purchaseDaysAgo),
    updated_at: ago(Math.max(0, (assetCounter * 3) % 38)),
  } satisfies Asset;
}));

const assetById = (id: string) => demoAssets.find((asset) => asset.id === id)!;

export function getDemoEventsForAsset(assetId: string): AssetEvent[] {
  const asset = assetById(assetId);
  if (!asset) return [];
  if (asset.id === "ast-1") {
    return [
      { id: "evt-ast1-5", event_type: "assigned", from_status: "available", to_status: "assigned", notes: "Reassigned after service verification and employee handover.", created_at: ago(2), employee_name: asset.employee_name, actor_name: "Raka Wijaya" },
      { id: "evt-ast1-4", event_type: "maintenance_completed", from_status: "maintenance", to_status: "available", notes: "Keyboard top-case replacement completed under warranty.", created_at: ago(45), employee_name: null, actor_name: "Bagas Saputra" },
      { id: "evt-ast1-3", event_type: "maintenance_started", from_status: "assigned", to_status: "maintenance", notes: "Intermittent keyboard issue confirmed during diagnosis.", created_at: ago(49), employee_name: asset.employee_name, actor_name: "Bagas Saputra" },
      { id: "evt-ast1-2", event_type: "assigned", from_status: "available", to_status: "assigned", notes: "Initial employee handover completed with BAST.", created_at: ago(270), employee_name: asset.employee_name, actor_name: "Raka Wijaya" },
      { id: "evt-ast1-1", event_type: "registered", from_status: null, to_status: "available", notes: "Asset registered from PO and invoice import.", created_at: asset.created_at, employee_name: null, actor_name: "Aulia Rahman" },
    ];
  }
  const events: AssetEvent[] = [
    { id: `evt-${asset.id}-registered`, event_type: "registered", from_status: null, to_status: "available", notes: "Asset registered from procurement receiving.", created_at: asset.created_at, employee_name: null, actor_name: "Aulia Rahman" },
  ];
  if (asset.status === "assigned") {
    events.unshift({ id: `evt-${asset.id}-assigned`, event_type: "assigned", from_status: "available", to_status: "assigned", notes: "Employee handover completed and custody acknowledged.", created_at: ago(12 + Number(asset.id.split("-")[1]) % 90), employee_name: asset.employee_name, actor_name: "Raka Wijaya" });
  } else if (asset.status === "maintenance") {
    events.unshift({ id: `evt-${asset.id}-maintenance`, event_type: "maintenance_started", from_status: "available", to_status: "maintenance", notes: "Service ticket opened after technical inspection.", created_at: ago(1 + Number(asset.id.split("-")[1]) % 8), employee_name: null, actor_name: "Bagas Saputra" });
  } else if (asset.status === "retired") {
    events.unshift({ id: `evt-${asset.id}-retired`, event_type: "status_changed", from_status: "available", to_status: "retired", notes: "Asset retired after lifecycle and residual-value review.", created_at: ago(25 + Number(asset.id.split("-")[1]) % 120), employee_name: null, actor_name: "Raka Wijaya" });
  } else if (asset.status === "lost") {
    events.unshift({ id: `evt-${asset.id}-lost`, event_type: "status_changed", from_status: "assigned", to_status: "lost", notes: "Asset marked missing after incident escalation and employee confirmation.", created_at: ago(3), employee_name: null, actor_name: "Raka Wijaya" });
  } else if (Number(asset.id.split("-")[1]) % 5 === 0) {
    events.unshift({ id: `evt-${asset.id}-returned`, event_type: "returned", from_status: "assigned", to_status: "available", notes: "Asset returned in good condition and passed IT inspection.", created_at: ago(18 + Number(asset.id.split("-")[1]) % 60), employee_name: demoEmployees[Number(asset.id.split("-")[1]) % demoEmployees.length].full_name, actor_name: "Bagas Saputra" });
  }
  return events;
}

export const demoRequests: AssetRequest[] = [
  { id: "req-1", request_no: "REQ-000141", requester_id: "emp-5", requester_name: "Dimas Putra", category_id: "cat-laptop", category_name: "Laptop", requested_asset_name: "Developer laptop — 32 GB RAM / 1 TB SSD", justification: "Existing laptop is approaching four years and build times are affecting delivery throughput.", priority: "high", status: "submitted", needed_by: inDays(8), created_at: ago(1) },
  { id: "req-2", request_no: "REQ-000140", requester_id: "emp-20", requester_name: "Reza Maulana", category_id: "cat-monitor", category_name: "Monitor", requested_asset_name: "27-inch QHD design monitor", justification: "Dedicated color-accurate display for design handoff and prototype review.", priority: "medium", status: "submitted", needed_by: inDays(12), created_at: ago(2) },
  { id: "req-3", request_no: "REQ-000139", requester_id: "emp-13", requester_name: "Kevin Surya", category_id: "cat-mobile", category_name: "Mobile Phone", requested_asset_name: "iOS test device", justification: "Required for mobile regression testing across supported iOS versions.", priority: "medium", status: "submitted", needed_by: inDays(15), created_at: ago(3) },
  { id: "req-4", request_no: "REQ-000138", requester_id: "emp-22", requester_name: "Aditya Kurniawan", category_id: "cat-tablet", category_name: "Tablet", requested_asset_name: "Presentation tablet", justification: "Customer workshop, whiteboarding, and solution demo use.", priority: "low", status: "submitted", needed_by: inDays(20), created_at: ago(4) },
  { id: "req-5", request_no: "REQ-000137", requester_id: "emp-8", requester_name: "Sinta Lestari", category_id: "cat-laptop", category_name: "Laptop", requested_asset_name: "Customer-success laptop", justification: "Replacement due to battery health below 70% and repeated service incidents.", priority: "high", status: "approved", needed_by: inDays(5), approver_name: "Raka Wijaya", created_at: ago(5) },
  { id: "req-6", request_no: "REQ-000136", requester_id: "emp-15", requester_name: "Citra Dewi", category_id: "cat-mobile", category_name: "Mobile Phone", requested_asset_name: "Campaign content phone", justification: "Short-form content production and social media publishing.", priority: "medium", status: "approved", needed_by: inDays(9), approver_name: "Raka Wijaya", created_at: ago(6) },
  { id: "req-7", request_no: "REQ-000135", requester_id: "emp-23", requester_name: "Laras Wulandari", category_id: "cat-monitor", category_name: "Monitor", requested_asset_name: "Data analytics monitor", justification: "Second monitor requested for dashboard development and data validation.", priority: "medium", status: "approved", needed_by: inDays(10), approver_name: "Raka Wijaya", created_at: ago(8) },
  { id: "req-8", request_no: "REQ-000134", requester_id: "emp-2", requester_name: "Andi Pratama", category_id: "cat-laptop", category_name: "Laptop", requested_asset_name: "Enterprise sales laptop", justification: "Refresh completed according to executive sales hardware standard.", priority: "high", status: "fulfilled", needed_by: null, approver_name: "Raka Wijaya", fulfilled_asset_tag: "AST-001001", created_at: ago(25) },
  { id: "req-9", request_no: "REQ-000133", requester_id: "emp-11", requester_name: "Rizky Hidayat", category_id: "cat-mobile", category_name: "Mobile Phone", requested_asset_name: "Business mobile device", justification: "Customer call and authentication requirement for field sales activity.", priority: "medium", status: "fulfilled", needed_by: null, approver_name: "Raka Wijaya", fulfilled_asset_tag: "AST-001043", created_at: ago(32) },
  { id: "req-10", request_no: "REQ-000132", requester_id: "emp-10", requester_name: "Maya Permata", category_id: "cat-tablet", category_name: "Tablet", requested_asset_name: "Product discovery tablet", justification: "Research interviews and workshop facilitation.", priority: "low", status: "fulfilled", needed_by: null, approver_name: "Raka Wijaya", fulfilled_asset_tag: "AST-001051", created_at: ago(40) },
  { id: "req-11", request_no: "REQ-000131", requester_id: "emp-7", requester_name: "Fajar Ramadhan", category_id: "cat-laptop", category_name: "Laptop", requested_asset_name: "Spare operations laptop", justification: "Request superseded by pooled spare-device policy.", priority: "low", status: "rejected", needed_by: null, approver_name: "Raka Wijaya", created_at: ago(46) },
  { id: "req-12", request_no: "REQ-000130", requester_id: "emp-19", requester_name: "Farah Amalia", category_id: "cat-monitor", category_name: "Monitor", requested_asset_name: "Recruitment interview monitor", justification: "No longer required after workspace reconfiguration.", priority: "low", status: "cancelled", needed_by: null, created_at: ago(52) },
];

export const demoMaintenance: MaintenanceTicket[] = [
  { id: "mt-1", ticket_no: "MNT-000091", asset_id: "ast-10", asset_tag: assetById("ast-10").asset_tag, asset_name: assetById("ast-10").name, title: "Battery service recommended", description: "Battery health below service threshold after diagnostics.", priority: "high", status: "diagnosis", vendor_id: "ven-apple", vendor_name: demoVendors.find(v => v.id === "ven-apple")!.name, estimated_cost: 2_450_000, actual_cost: null, created_at: ago(1), completed_at: null },
  { id: "mt-2", ticket_no: "MNT-000090", asset_id: "ast-42", asset_tag: assetById("ast-42").asset_tag, asset_name: assetById("ast-42").name, title: "Display panel flickering", description: "Intermittent horizontal flicker appears after approximately 20 minutes.", priority: "high", status: "in_repair", vendor_id: "ven-samsung", vendor_name: demoVendors.find(v => v.id === "ven-samsung")!.name, estimated_cost: 850_000, actual_cost: null, created_at: ago(2), completed_at: null },
  { id: "mt-3", ticket_no: "MNT-000089", asset_id: "ast-77", asset_tag: assetById("ast-77").asset_tag, asset_name: assetById("ast-77").name, title: "PoE instability", description: "Access point drops power intermittently during peak utilization.", priority: "critical", status: "waiting_approval", vendor_id: "ven-network", vendor_name: demoVendors.find(v => v.id === "ven-network")!.name, estimated_cost: 1_650_000, actual_cost: null, created_at: ago(3), completed_at: null },
  { id: "mt-4", ticket_no: "MNT-000088", asset_id: "ast-84", asset_tag: assetById("ast-84").asset_tag, asset_name: assetById("ast-84").name, title: "Projector laser module inspection", description: "Brightness degradation reported by facilities team.", priority: "medium", status: "open", vendor_id: "ven-av", vendor_name: demoVendors.find(v => v.id === "ven-av")!.name, estimated_cost: 3_250_000, actual_cost: null, created_at: ago(4), completed_at: null },
  { id: "mt-5", ticket_no: "MNT-000087", asset_id: "ast-1", asset_tag: assetById("ast-1").asset_tag, asset_name: assetById("ast-1").name, title: "Keyboard top-case replacement", description: "Several keys intermittently failed during normal use.", priority: "medium", status: "completed", vendor_id: "ven-apple", vendor_name: demoVendors.find(v => v.id === "ven-apple")!.name, estimated_cost: 1_200_000, actual_cost: 1_100_000, created_at: ago(49), completed_at: ago(45) },
  { id: "mt-6", ticket_no: "MNT-000086", asset_id: "ast-18", asset_tag: assetById("ast-18").asset_tag, asset_name: assetById("ast-18").name, title: "USB-C charging port service", description: "Loose charging connection; port assembly cleaned and replaced.", priority: "medium", status: "completed", vendor_id: "ven-dell", vendor_name: demoVendors.find(v => v.id === "ven-dell")!.name, estimated_cost: 950_000, actual_cost: 875_000, created_at: ago(76), completed_at: ago(72) },
  { id: "mt-7", ticket_no: "MNT-000085", asset_id: "ast-34", asset_tag: assetById("ast-34").asset_tag, asset_name: assetById("ast-34").name, title: "Monitor stand replacement", description: "Stand hinge was loose and replaced under vendor warranty.", priority: "low", status: "completed", vendor_id: "ven-samsung", vendor_name: demoVendors.find(v => v.id === "ven-samsung")!.name, estimated_cost: 450_000, actual_cost: 0, created_at: ago(95), completed_at: ago(91) },
  { id: "mt-8", ticket_no: "MNT-000084", asset_id: "ast-47", asset_tag: assetById("ast-47").asset_tag, asset_name: assetById("ast-47").name, title: "Battery replacement", description: "Battery replaced after capacity degradation.", priority: "medium", status: "completed", vendor_id: "ven-apple", vendor_name: demoVendors.find(v => v.id === "ven-apple")!.name, estimated_cost: 1_600_000, actual_cost: 1_550_000, created_at: ago(120), completed_at: ago(116) },
  { id: "mt-9", ticket_no: "MNT-000083", asset_id: "ast-58", asset_tag: assetById("ast-58").asset_tag, asset_name: assetById("ast-58").name, title: "Scroll wheel cleaning", description: "Preventive cleaning and switch inspection.", priority: "low", status: "completed", vendor_id: "ven-logitech", vendor_name: demoVendors.find(v => v.id === "ven-logitech")!.name, estimated_cost: 150_000, actual_cost: 125_000, created_at: ago(138), completed_at: ago(136) },
];

export const demoInventory: InventoryItem[] = [
  ["inv-1","CAB-HDMI-2M","HDMI Cable 2m","pcs",7,12,85_000,"IT Storage & Staging","PT Visual Media Integrasi"],
  ["inv-2","ADP-USBC-HDMI","USB-C to HDMI Adapter","pcs",18,8,325_000,"IT Storage & Staging","PT Peripheral Solusi Indonesia"],
  ["inv-3","MOUSE-WL-BASIC","Wireless Mouse","pcs",22,10,190_000,"IT Storage & Staging","PT Peripheral Solusi Indonesia"],
  ["inv-4","KEYB-WL-COMPACT","Wireless Compact Keyboard","pcs",6,8,425_000,"IT Storage & Staging","PT Peripheral Solusi Indonesia"],
  ["inv-5","HEADSET-USB","USB Conference Headset","pcs",9,10,675_000,"IT Storage & Staging","PT Peripheral Solusi Indonesia"],
  ["inv-6","CAB-LAN-CAT6","CAT6 Patch Cable 3m","pcs",31,15,58_000,"Primary Data Center","PT Infrastruktur Digital Asia"],
  ["inv-7","ADP-USBC-65W","USB-C 65W Power Adapter","pcs",5,8,780_000,"IT Storage & Staging","PT Mitra Digital Prima"],
  ["inv-8","BAT-UPS-12V","UPS Replacement Battery 12V","pcs",3,4,620_000,"Primary Data Center","PT Infrastruktur Digital Asia"],
  ["inv-9","DOCK-USBC","USB-C Docking Station","pcs",11,6,1_850_000,"IT Storage & Staging","PT Dell Indonesia"],
  ["inv-10","LABEL-ASSET-50","Asset Label Roll 50x25mm","roll",14,5,145_000,"IT Storage & Staging",null],
  ["inv-11","CLEAN-SCREEN","Screen Cleaning Kit","set",27,10,75_000,"IT Storage & Staging",null],
  ["inv-12","CABLE-TIE-200","Reusable Cable Tie Pack","pack",4,6,95_000,"Primary Data Center",null],
  ["inv-13","WEBCAM-FHD","Full HD USB Webcam","pcs",13,5,710_000,"IT Storage & Staging","PT Peripheral Solusi Indonesia"],
  ["inv-14","BAG-LAPTOP-14","14-inch Laptop Sleeve","pcs",16,8,295_000,"IT Storage & Staging","PT Ruang Kerja Nusantara"],
  ["inv-15","SSD-NVME-1TB","NVMe SSD 1TB Spare","pcs",4,5,1_450_000,"IT Storage & Staging","PT Infrastruktur Digital Asia"],
].map(([id, sku, name, unit, quantity_on_hand, reorder_level, unit_cost, location_name, vendor_name], index) => ({
  id, sku, name, unit, quantity_on_hand, reorder_level, unit_cost, location_name, vendor_name, updated_at: ago(index % 7),
})) as InventoryItem[];

const activeAssignments: AssignmentRecord[] = demoAssets.filter((asset) => asset.status === "assigned").map((asset, index) => ({
  id: `asn-active-${index + 1}`,
  asset_id: asset.id,
  asset_tag: asset.asset_tag,
  asset_name: asset.name,
  employee_name: asset.employee_name,
  condition_out: asset.condition === "new" ? "new" : "good",
  condition_in: null,
  assigned_at: ago(10 + ((index * 7) % 260)),
  returned_at: null,
}));

const historicalAssignmentIds = [15, 21, 41, 50, 54, 63, 64, 73, 79, 82, 83];
const historicalAssignments: AssignmentRecord[] = historicalAssignmentIds.map((number, index) => {
  const asset = assetById(`ast-${number}`);
  const employee = demoEmployees[(number + 4) % demoEmployees.length];
  const assignedAt = 130 + index * 17;
  return {
    id: `asn-historical-${index + 1}`,
    asset_id: asset.id,
    asset_tag: asset.asset_tag,
    asset_name: asset.name,
    employee_name: employee.full_name,
    condition_out: "good",
    condition_in: index % 4 === 0 ? "fair" : "good",
    assigned_at: ago(assignedAt),
    returned_at: ago(assignedAt - 82),
  };
});

export const demoAssignments: AssignmentRecord[] = [...activeAssignments, ...historicalAssignments].sort((a, b) => +new Date(b.assigned_at) - +new Date(a.assigned_at));

export const demoNotifications: Notification[] = [
  { id: "not-1", title: "4 requests need approval", body: "High-priority laptop and device requests are waiting in the approval queue.", link: "/requests", read_at: null, created_at: ago(0) },
  { id: "not-2", title: "9 warranties approaching", body: "Assets will enter the warranty-expiry window within the next 90 days.", link: "/reports", read_at: null, created_at: ago(0) },
  { id: "not-3", title: "7 stock items below reorder level", body: "Power adapters, headset, batteries, cable ties, and SSD spares require replenishment.", link: "/inventory", read_at: null, created_at: ago(1) },
  { id: "not-4", title: "Critical network maintenance", body: "UniFi access point PoE instability is waiting for repair approval.", link: "/maintenance", read_at: null, created_at: ago(1) },
  { id: "not-5", title: "Asset marked missing", body: `${assetById("ast-30").asset_tag} is under incident investigation.`, link: `/assets/ast-30`, read_at: null, created_at: ago(3) },
  { id: "not-6", title: "Monthly inventory review complete", body: "Serialized asset reconciliation reached 98.8% verified coverage.", link: "/reports", read_at: ago(2), created_at: ago(4) },
  { id: "not-7", title: "Repair completed", body: `${assetById("ast-1").asset_tag} returned from vendor service and passed inspection.`, link: "/assets/ast-1", read_at: ago(30), created_at: ago(45) },
  { id: "not-8", title: "New asset batch received", body: "12 new employee devices were registered from procurement receiving.", link: "/assets", read_at: ago(60), created_at: ago(62) },
];

export const demoAudit: AuditLog[] = [
  [1,"Raka Wijaya","asset","ast-1","assign",{ employee: "Andi Pratama", asset_tag: "AST-001001" },2],
  [2,"Bagas Saputra","maintenance","mt-1","create",{ priority: "high", ticket_no: "MNT-000091" },1],
  [3,"Raka Wijaya","request","req-5","approve",{ request_no: "REQ-000137" },2],
  [4,"Aulia Rahman","asset","ast-2","create",{ source: "procurement_receiving" },6],
  [5,"Bagas Saputra","asset","ast-42","status_change",{ from: "available", to: "maintenance" },2],
  [6,"Raka Wijaya","request","req-8","fulfill",{ asset_tag: "AST-001001" },25],
  [7,"Aulia Rahman","inventory","inv-7","adjust",{ delta: 10, reason: "PO receiving" },8],
  [8,"Bagas Saputra","asset","ast-15","return",{ condition: "good" },14],
  [9,"Raka Wijaya","asset","ast-30","status_change",{ from: "assigned", to: "lost" },3],
  [10,"Aulia Rahman","vendor","ven-av","create",{ name: "PT Visual Media Integrasi" },44],
  [11,"Bagas Saputra","maintenance","mt-6","complete",{ actual_cost: 875000 },72],
  [12,"Raka Wijaya","request","req-11","reject",{ reason: "Use pooled spare device" },44],
  [13,"Aulia Rahman","inventory","inv-1","adjust",{ delta: -4, reason: "Meeting room deployment" },1],
  [14,"Bagas Saputra","asset","ast-47","maintenance_complete",{ actual_cost: 1550000 },116],
  [15,"Raka Wijaya","profile","demo-viewer-finance","invite",{ role: "viewer" },180],
  [16,"Aulia Rahman","asset","ast-51","create",{ source: "purchase_order" },230],
  [17,"Bagas Saputra","asset","ast-58","maintenance_complete",{ actual_cost: 125000 },136],
  [18,"Raka Wijaya","organization","org-demo","settings_update",{ primary_color: "#3467f6" },200],
  [19,"Aulia Rahman","inventory","inv-15","adjust",{ delta: 5, reason: "Safety stock replenishment" },6],
  [20,"Bagas Saputra","asset","ast-73","return",{ condition: "good" },35],
  [21,"Raka Wijaya","request","req-9","fulfill",{ asset_tag: "AST-001043" },32],
  [22,"Aulia Rahman","asset","ast-84","status_change",{ from: "available", to: "maintenance" },4],
  [23,"Bagas Saputra","inventory","inv-8","adjust",{ delta: -1, reason: "UPS preventive maintenance" },12],
  [24,"Raka Wijaya","request","req-10","fulfill",{ asset_tag: "AST-001051" },40],
].map(([id, actor_name, entity_type, entity_id, action, metadata, days]) => ({ id, actor_name, entity_type, entity_id, action, metadata, created_at: ago(Number(days)) })) as AuditLog[];

export const demoAttachmentsByAsset: Record<string, Attachment[]> = {
  "ast-1": [
    { id: "att-1", file_name: "Invoice_AST-001001.pdf", storage_path: "demo/ast-1/invoice.pdf", mime_type: "application/pdf", size_bytes: 284_000, created_at: ago(310) },
    { id: "att-2", file_name: "BAST_Andi_Pratama_AST-001001.pdf", storage_path: "demo/ast-1/bast.pdf", mime_type: "application/pdf", size_bytes: 198_000, created_at: ago(270) },
    { id: "att-3", file_name: "Warranty_Service_Report.pdf", storage_path: "demo/ast-1/warranty.pdf", mime_type: "application/pdf", size_bytes: 356_000, created_at: ago(45) },
    { id: "att-4", file_name: "Asset_Photo_AST-001001.jpg", storage_path: "demo/ast-1/photo.jpg", mime_type: "image/jpeg", size_bytes: 742_000, created_at: ago(2) },
  ],
  "ast-10": [
    { id: "att-10", file_name: "Battery_Diagnostic_Report.pdf", storage_path: "demo/ast-10/diagnostic.pdf", mime_type: "application/pdf", size_bytes: 225_000, created_at: ago(1) },
    { id: "att-11", file_name: "Vendor_Quotation_MNT-000091.pdf", storage_path: "demo/ast-10/quotation.pdf", mime_type: "application/pdf", size_bytes: 174_000, created_at: ago(1) },
  ],
  "ast-42": [
    { id: "att-20", file_name: "Monitor_Service_Intake.pdf", storage_path: "demo/ast-42/intake.pdf", mime_type: "application/pdf", size_bytes: 214_000, created_at: ago(2) },
  ],
  "ast-77": [
    { id: "att-30", file_name: "Network_Diagnostic_MNT-000089.pdf", storage_path: "demo/ast-77/network.pdf", mime_type: "application/pdf", size_bytes: 412_000, created_at: ago(3) },
  ],
};

export const demoAttachmentLookup: Attachment[] = Object.values(demoAttachmentsByAsset).flat();
