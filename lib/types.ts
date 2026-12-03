export type AppRole = "super_admin" | "asset_admin" | "viewer";
export type AssetStatus = "available" | "assigned" | "maintenance" | "retired" | "lost";
export type AssetCondition = "new" | "good" | "fair" | "poor" | "repair";
export type RequestStatus = "draft" | "submitted" | "approved" | "rejected" | "fulfilled" | "cancelled";
export type MaintenanceStatus = "open" | "diagnosis" | "waiting_approval" | "in_repair" | "completed" | "cancelled";
export type Priority = "low" | "medium" | "high" | "critical";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  primary_color?: string | null;
  asset_prefix: string;
  asset_number_next?: number;
  asset_number_padding?: number;
  asset_number_mode?: "automatic" | "manual" | "hybrid";
  // Legacy SaaS columns remain in database for backward compatible upgrades.
  plan?: "starter" | "business" | "enterprise";
  subscription_status?: "trialing" | "active" | "past_due" | "cancelled";
  trial_ends_at?: string | null;
  asset_limit?: number;
  user_limit?: number;
};

export type Profile = {
  id: string;
  full_name: string;
  email?: string | null;
  role: AppRole;
  department?: string | null;
  active: boolean;
  organization_id?: string | null;
  organization_name?: string | null;
  organization_slug?: string | null;
  plan?: Organization["plan"] | null;
  employee_id?: string | null;
  employee_name?: string | null;
};

export type Employee = {
  id: string;
  employee_code: string;
  full_name: string;
  email: string;
  department: string | null;
  title: string | null;
  active: boolean;
  photo_path?: string | null;
};

export type Asset = {
  id: string;
  asset_tag: string;
  image_path?: string | null;
  archived_at?: string | null;
  archived_by?: string | null;
  name: string;
  serial_number: string | null;
  brand: string | null;
  model: string | null;
  status: AssetStatus;
  condition: AssetCondition;
  category_id: string | null;
  category_name: string | null;
  location_id: string | null;
  location_name: string | null;
  vendor_id: string | null;
  vendor_name: string | null;
  assigned_to: string | null;
  employee_name: string | null;
  employee_email: string | null;
  purchase_date: string | null;
  purchase_price: number | null;
  warranty_until: string | null;
  po_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type AssetEvent = {
  id: string;
  event_type: string;
  from_status: AssetStatus | null;
  to_status: AssetStatus | null;
  notes: string | null;
  created_at: string;
  employee_name?: string | null;
  actor_name?: string | null;
};

export type AssetRequest = {
  id: string;
  request_no: string;
  requester_id: string;
  requester_name: string | null;
  category_id: string | null;
  category_name: string | null;
  requested_asset_name: string;
  justification: string;
  priority: Priority;
  status: RequestStatus;
  needed_by: string | null;
  approver_name?: string | null;
  fulfilled_asset_tag?: string | null;
  created_at: string;
  rejection_reason?: string | null;
  rejected_at?: string | null;
};

export type MaintenanceTicket = {
  id: string;
  ticket_no: string;
  asset_id: string;
  employee_id?: string;
  asset_tag: string | null;
  asset_name: string | null;
  title: string;
  description: string | null;
  priority: Priority;
  status: MaintenanceStatus;
  vendor_id: string | null;
  vendor_name: string | null;
  estimated_cost: number | null;
  actual_cost: number | null;
  created_at: string;
  completed_at: string | null;
};

export type InventoryItem = {
  id: string;
  sku: string;
  name: string;
  unit: string;
  quantity_on_hand: number;
  reorder_level: number;
  unit_cost: number | null;
  location_name: string | null;
  vendor_name: string | null;
  updated_at: string;
};

export type AssignmentRecord = {
  id: string;
  asset_id: string;
  asset_tag: string | null;
  asset_name: string | null;
  employee_name: string | null;
  employee_id?: string | null;
  condition_out: AssetCondition;
  condition_in: AssetCondition | null;
  assigned_at: string;
  returned_at: string | null;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

export type AuditLog = {
  id: number | string;
  actor_name: string | null;
  entity_type: string;
  entity_id: string | null;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

export type Lookup = { id: string; name: string };
export type Vendor = Lookup & { email?: string | null; phone?: string | null };
export type Location = Lookup & { code?: string | null };
export type Attachment = { id: string; file_name: string; storage_path: string; mime_type: string | null; size_bytes: number | null; created_at: string };
