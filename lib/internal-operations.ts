import { isDemoMode } from "@/lib/env";
import { demoAssets, demoEmployees, demoLocations } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { AssetCondition, Priority } from "@/lib/types";

export type StocktakeSession = {
  id:string; title:string; status:"open"|"completed"; location_id:string|null;
  location_name:string|null; notes:string|null; created_at:string; completed_at:string|null;
};
export type StocktakeCheck = {
  id:string; asset_id:string; asset_tag:string; asset_name:string; observed_condition:AssetCondition;
  observed_location_name:string|null; outcome:"matched"|"attention"; notes:string|null; checked_at:string;
};
export type OffboardingCase = {
  id:string; employee_id:string; employee_name:string; employee_code:string;
  status:"open"|"completed"; notes:string|null; created_at:string; completed_at:string|null;
};
export type IssueReport = {
  id:string; asset_id:string; asset_tag:string; asset_name:string; employee_name:string;
  title:string; description:string; priority:Priority; status:"open"|"acknowledged"|"resolved";
  created_at:string; resolved_at:string|null;
};

export async function getStocktakeSessions():Promise<StocktakeSession[]> {
  if(isDemoMode())return [{id:"demo-stocktake",title:"Audit Inventaris Kantor Pusat",status:"open",location_id:null,location_name:null,notes:"Contoh sesi pemeriksaan. Mode demo tidak menyimpan perubahan.",created_at:"2026-11-15T08:00:00Z",completed_at:null}];
  const s=await createClient();const {data,error}=await s.from("stocktake_sessions")
    .select("id,title,status,location_id,notes,created_at,completed_at,location:locations(name)")
    .order("created_at",{ascending:false});
  if(error)throw error;
  return (data??[]).map((r:any)=>({...r,location_name:r.location?.name??null}));
}
export async function getStocktakeChecks(sessionId:string):Promise<StocktakeCheck[]> {
  if(isDemoMode())return demoAssets.slice(0,5).map((asset,i)=>({id:`demo-check-${i}`,asset_id:asset.id,asset_tag:asset.asset_tag,asset_name:asset.name,observed_condition:asset.condition,observed_location_name:asset.location_name,outcome:"matched",notes:null,checked_at:"2026-11-15T08:00:00Z"}));
  const s=await createClient();const {data,error}=await s.from("stocktake_checks")
    .select("id,asset_id,observed_condition,outcome,notes,checked_at,asset:assets(asset_tag,name),location:locations(name)")
    .eq("session_id",sessionId).order("checked_at",{ascending:false});
  if(error)throw error;
  return (data??[]).map((r:any)=>({...r,asset_tag:r.asset?.asset_tag??"—",asset_name:r.asset?.name??"—",observed_location_name:r.location?.name??null}));
}
export async function getOffboardingCases():Promise<OffboardingCase[]> {
  if(isDemoMode())return [{id:"demo-offboard",employee_id:demoEmployees[4].id,employee_name:demoEmployees[4].full_name,employee_code:demoEmployees[4].employee_code,status:"open",notes:"Checklist pengembalian aset sebelum exit",created_at:"2026-11-13T09:00:00Z",completed_at:null}];
  const s=await createClient();const {data,error}=await s.from("employee_offboarding")
    .select("id,employee_id,status,notes,created_at,completed_at,employee:employees(full_name,employee_code)")
    .order("created_at",{ascending:false});
  if(error)throw error;
  return (data??[]).map((r:any)=>({...r,employee_name:r.employee?.full_name??"—",employee_code:r.employee?.employee_code??"—"}));
}
export async function getIssueReports():Promise<IssueReport[]> {
  if(isDemoMode())return [
    {id:"demo-issue-1",asset_id:demoAssets[0].id,asset_tag:demoAssets[0].asset_tag,asset_name:demoAssets[0].name,employee_name:demoEmployees[1].full_name,title:"Laptop terlalu panas",description:"Perangkat terasa panas saat video conference panjang.",priority:"medium",status:"open",created_at:"2026-11-17T08:00:00Z",resolved_at:null},
    {id:"demo-issue-2",asset_id:demoAssets[2].id,asset_tag:demoAssets[2].asset_tag,asset_name:demoAssets[2].name,employee_name:demoEmployees[2].full_name,title:"Baterai cepat habis",description:"Daya berkurang drastis setelah penggunaan rutin.",priority:"high",status:"acknowledged",created_at:"2026-11-16T09:00:00Z",resolved_at:null},
  ] as IssueReport[];
  const s=await createClient();const {data,error}=await s.from("asset_issue_reports")
    .select("id,asset_id,title,description,priority,status,created_at,resolved_at,asset:assets(asset_tag,name),employee:employees(full_name)")
    .order("created_at",{ascending:false});
  if(error)throw error;
  return (data??[]).map((r:any)=>({...r,asset_tag:r.asset?.asset_tag??"—",asset_name:r.asset?.name??"—",employee_name:r.employee?.full_name??"—"}));
}
