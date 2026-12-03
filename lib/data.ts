import { isDemoMode } from "@/lib/env";
import { demoAssets, demoAssignments, demoAttachmentsByAsset, demoAudit, demoCategories, demoEmployees, demoInventory, demoLocations, demoMaintenance, demoNotifications, demoOrganization, demoProfiles, demoRequests, demoVendors, getDemoEventsForAsset } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Asset,AssetEvent,AssetRequest,AssignmentRecord,Attachment,AuditLog,Employee,InventoryItem,Location,Lookup,MaintenanceTicket,Notification,Organization,Profile,Vendor } from "@/lib/types";

function mapAsset(row:any):Asset{return {...row,purchase_price:row.purchase_price==null?null:Number(row.purchase_price),category_name:row.category?.name??null,location_name:row.location?.name??null,vendor_name:row.vendor?.name??null,employee_name:row.employee?.full_name??null,employee_email:row.employee?.email??null};}
export async function getAssets(query="",status="all"){
 if(isDemoMode()){const q=query.trim().toLowerCase();return demoAssets.filter(a=>{const m=!q||[a.asset_tag,a.name,a.serial_number,a.employee_name,a.category_name].some(v=>v?.toLowerCase().includes(q));return m&&(status==="all"||a.status===status);});}
 const supabase=await createClient();let req=supabase.from("assets").select("*, category:asset_categories(name), location:locations(name), vendor:vendors(name), employee:employees(full_name,email)").order("created_at",{ascending:false});
 if(status==="archived")req=req.not("archived_at","is",null);
 else {req=req.is("archived_at",null);if(["available","assigned","maintenance","retired","lost"].includes(status))req=req.eq("status",status);}
 const safeQuery=query.trim().replace(/[,()%]/g,"").slice(0,80);
 if(safeQuery)req=req.or(`asset_tag.ilike.%${safeQuery}%,name.ilike.%${safeQuery}%,serial_number.ilike.%${safeQuery}%`);
 const {data,error}=await req;if(error)throw error;return (data??[]).map(mapAsset);
}
export async function getAsset(id:string):Promise<Asset|null>{if(isDemoMode())return demoAssets.find(a=>a.id===id)??null;const s=await createClient();const {data,error}=await s.from("assets").select("*, category:asset_categories(name), location:locations(name), vendor:vendors(name), employee:employees(full_name,email)").eq("id",id).maybeSingle();if(error)throw error;return data?mapAsset(data):null;}
export async function getAssetEvents(assetId:string):Promise<AssetEvent[]>{if(isDemoMode())return getDemoEventsForAsset(assetId);const s=await createClient();const {data,error}=await s.from("asset_events").select("id,event_type,from_status,to_status,notes,created_at,employee:employees(full_name),actor:profiles(full_name)").eq("asset_id",assetId).order("created_at",{ascending:false});if(error)throw error;return (data??[]).map((r:any)=>({...r,employee_name:r.employee?.full_name??null,actor_name:r.actor?.full_name??null}));}
export async function getEmployees():Promise<Employee[]>{if(isDemoMode())return demoEmployees;const s=await createClient();const {data,error}=await s.from("employees").select("*").order("full_name");if(error)throw error;return data??[];}
async function getLookup(table:"asset_categories"|"locations"|"vendors",fallback:Lookup[]){if(isDemoMode())return fallback;const s=await createClient();const {data,error}=await s.from(table).select("id,name").order("name");if(error)throw error;return (data??[]) as Lookup[];}
export const getCategories=()=>getLookup("asset_categories",demoCategories);
export async function getLocations():Promise<Location[]>{if(isDemoMode())return demoLocations;const s=await createClient();const {data,error}=await s.from("locations").select("id,code,name").order("name");if(error)throw error;return data??[];}
export async function getVendors():Promise<Vendor[]>{if(isDemoMode())return demoVendors;const s=await createClient();const {data,error}=await s.from("vendors").select("id,name,email,phone").order("name");if(error)throw error;return data??[];}
export async function getProfiles():Promise<Profile[]>{if(isDemoMode())return demoProfiles;const s=await createClient();const {data,error}=await s.from("profiles").select("id,full_name,role,department,active,organization_id,employee_id,employee:employees(full_name)").order("full_name");if(error)throw error;return (data??[]).map((r:any)=>({...r,employee_name:r.employee?.full_name??null})) as Profile[];}
export async function getOrganization():Promise<Organization|null>{if(isDemoMode())return demoOrganization;const s=await createClient();const {data,error}=await s.from("organizations").select("id,name,slug,logo_url,primary_color,asset_prefix,asset_number_next,asset_number_padding,asset_number_mode").maybeSingle();if(error)throw error;return data as Organization|null;}


export async function getRequests(): Promise<AssetRequest[]> {
  if (isDemoMode()) {
    return demoRequests;
  }

  const s = await createClient();

  const { data, error } = await s
    .from("asset_requests")
    .select(`
      id,
      request_no,
      requester_id,
      requested_asset_name,
      justification,
      priority,
      status,
      needed_by,
      created_at,
      rejection_reason,
      rejected_at,
      requester:employees(full_name),
      category:asset_categories(name),
      approver:profiles!asset_requests_approver_id_fkey(full_name),
      fulfilled:assets(asset_tag)
    `)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw error;
  }

  return (data ?? []).map((r: any) => ({
    ...r,
    requester_name:
      r.requester?.full_name ?? null,
    category_name:
      r.category?.name ?? null,
    approver_name:
      r.approver?.full_name ?? null,
    fulfilled_asset_tag:
      r.fulfilled?.asset_tag ?? null,
    rejection_reason:
      r.rejection_reason ?? null,
    rejected_at:
      r.rejected_at ?? null,
  }));
}

export async function getMaintenanceTickets():Promise<MaintenanceTicket[]>{if(isDemoMode())return demoMaintenance;const s=await createClient();const {data,error}=await s.from("maintenance_tickets").select("id,ticket_no,asset_id,title,description,priority,status,vendor_id,estimated_cost,actual_cost,created_at,completed_at,asset:assets(asset_tag,name),vendor:vendors(name)").order("created_at",{ascending:false});if(error)throw error;return (data??[]).map((r:any)=>({...r,estimated_cost:r.estimated_cost==null?null:Number(r.estimated_cost),actual_cost:r.actual_cost==null?null:Number(r.actual_cost),asset_tag:r.asset?.asset_tag??null,asset_name:r.asset?.name??null,vendor_name:r.vendor?.name??null}));}
export async function getInventoryItems():Promise<InventoryItem[]>{if(isDemoMode())return demoInventory;const s=await createClient();const {data,error}=await s.from("inventory_items").select("id,sku,name,unit,quantity_on_hand,reorder_level,unit_cost,updated_at,location:locations(name),vendor:vendors(name)").order("name");if(error)throw error;return (data??[]).map((r:any)=>({...r,quantity_on_hand:Number(r.quantity_on_hand),reorder_level:Number(r.reorder_level),unit_cost:r.unit_cost==null?null:Number(r.unit_cost),location_name:r.location?.name??null,vendor_name:r.vendor?.name??null}));}
export async function getAssignments():Promise<AssignmentRecord[]>{if(isDemoMode())return demoAssignments;const s=await createClient();const {data,error}=await s.from("asset_assignments").select(
  "id,asset_id,employee_id,condition_out,condition_in,assigned_at,returned_at,asset:assets(asset_tag,name),employee:employees(full_name)"
).order("assigned_at",{ascending:false});if(error)throw error;return (data??[]).map((r:any)=>({...r,asset_tag:r.asset?.asset_tag??null,asset_name:r.asset?.name??null,employee_name:r.employee?.full_name??null}));}
export async function getUnreadNotificationCount():Promise<number>{
 if(isDemoMode())return demoNotifications.filter(n=>!n.read_at).length;
 const s=await createClient();const {count,error}=await s.from("notifications").select("id",{count:"exact",head:true}).is("read_at",null);
 if(error){console.error("Unread notification count error",error.message);return 0;}
 return count??0;
}
export async function getNotifications():Promise<Notification[]>{if(isDemoMode())return demoNotifications;const s=await createClient();const {data,error}=await s.from("notifications").select("id,title,body,link,read_at,created_at").order("created_at",{ascending:false}).limit(50);if(error)throw error;return data??[];}
export async function getAuditLogs():Promise<AuditLog[]>{if(isDemoMode())return demoAudit;const s=await createClient();const {data,error}=await s.from("audit_logs").select("id,entity_type,entity_id,action,metadata,created_at,actor:profiles(full_name)").order("created_at",{ascending:false}).limit(250);if(error)throw error;return (data??[]).map((r:any)=>({...r,actor_name:r.actor?.full_name??null}));}
export async function getAttachments(assetId:string):Promise<Attachment[]>{if(isDemoMode())return demoAttachmentsByAsset[assetId]??[];const s=await createClient();const {data,error}=await s.from("asset_attachments").select("id,file_name,storage_path,mime_type,size_bytes,created_at").eq("asset_id",assetId).order("created_at",{ascending:false});if(error)throw error;return data??[];}

export async function getDashboardData(){const [assets,requests,maintenance,inventory]=await Promise.all([getAssets(),getRequests(),getMaintenanceTickets(),getInventoryItems()]);const total=assets.length,assigned=assets.filter(a=>a.status==="assigned").length,available=assets.filter(a=>a.status==="available").length,maintenanceCount=assets.filter(a=>a.status==="maintenance").length,lost=assets.filter(a=>a.status==="lost").length,value=assets.reduce((s,a)=>s+(a.purchase_price??0),0);const categoryMap=new Map<string,number>();assets.forEach(a=>categoryMap.set(a.category_name??"Uncategorized",(categoryMap.get(a.category_name??"Uncategorized")??0)+1));const categories=[...categoryMap.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6);const warrantySoon=assets.filter(a=>{if(!a.warranty_until)return false;const days=(new Date(a.warranty_until).getTime()-Date.now())/86400000;return days>=0&&days<=90}).length;return {assets,total,assigned,available,maintenance:maintenanceCount,lost,value,categories,warrantySoon,pendingRequests:requests.filter(r=>r.status==="submitted").length,openTickets:maintenance.filter(m=>!["completed","cancelled"].includes(m.status)).length,lowStock:inventory.filter(i=>i.quantity_on_hand<=i.reorder_level).length};}
