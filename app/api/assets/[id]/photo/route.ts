import {NextResponse} from "next/server";
import {requireTenantProfile} from "@/lib/auth";
import {createClient} from "@/lib/supabase/server";
import {isDemoMode} from "@/lib/env";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const profile=await requireTenantProfile();const {id}=await params;
 if(isDemoMode())return new NextResponse(null,{status:404});
 const s=await createClient();const {data:asset,error}=await s.from("assets").select("image_path,assigned_to,organization_id").eq("id",id).maybeSingle();
 if(error||!asset||asset.organization_id!==profile.organization_id||!asset.image_path)return new NextResponse(null,{status:404});
 if(profile.role==="viewer" && (!profile.employee_id || asset.assigned_to!==profile.employee_id))return new NextResponse(null,{status:403});
 const {data,error:signError}=await s.storage.from("asset-files").createSignedUrl(asset.image_path,60);
 if(signError||!data)return new NextResponse(null,{status:404});
 const response=NextResponse.redirect(data.signedUrl);response.headers.set("Cache-Control","private, no-store");return response;
}
