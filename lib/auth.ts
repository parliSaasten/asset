import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { demoProfile } from "@/lib/demo";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { canManage } from "@/lib/utils";

export async function getSessionProfile(): Promise<Profile | null> {
  if (isDemoMode()) { const store=await cookies(); return store.get("assetflow-demo-session")?.value==="1" ? demoProfile : null; }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)return null;
  const {data}=await supabase.from("profiles").select("id,full_name,role,department,active,organization_id,employee_id,organization:organizations(name,slug),employee:employees(full_name)").eq("id",user.id).single();
  if(!data || data.active===false)return null;
  const org=Array.isArray((data as any).organization) ? (data as any).organization[0] : (data as any).organization;const emp=Array.isArray((data as any).employee)?(data as any).employee[0]:(data as any).employee;
  return {id:data.id,full_name:data.full_name,email:user.email,role:data.role,department:data.department,active:data.active,organization_id:data.organization_id,organization_name:org?.name??null,organization_slug:org?.slug??null,employee_id:(data as any).employee_id??null,employee_name:emp?.full_name??null} as Profile;
}
export async function requireProfile(){ const p=await getSessionProfile(); if(!p)redirect("/login"); return p; }
export async function requireTenantProfile(){ const p=await requireProfile(); if(!isDemoMode() && !p.organization_id)redirect("/onboarding"); return p; }
export async function requireManager(){ const p=await requireTenantProfile(); if(!canManage(p.role))redirect("/dashboard?forbidden=1"); return p; }
export async function requireSuperAdmin(){ const p=await requireTenantProfile(); if(p.role!=="super_admin")redirect("/dashboard?forbidden=1"); return p; }
