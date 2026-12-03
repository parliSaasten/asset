import {NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
import {getSessionProfile} from "@/lib/auth";
import {isDemoMode} from "@/lib/env";

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const profile=await getSessionProfile();
  if(!profile)return new NextResponse(null,{status:401,headers:{"Cache-Control":"private, no-store"}});
  if(!profile.organization_id||!(["super_admin","asset_admin"].includes(profile.role)))
    return new NextResponse(null,{status:403,headers:{"Cache-Control":"private, no-store"}});
  if(isDemoMode())return new NextResponse(null,{status:404});
  const {id}=await params;
  if(!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(id))
    return new NextResponse(null,{status:404});
  const supabase=await createClient();
  const {data:employee,error}=await supabase.from("employees")
    .select("photo_path").eq("id",id).eq("organization_id",profile.organization_id).maybeSingle();
  if(error||!employee?.photo_path)return new NextResponse(null,{status:404,headers:{"Cache-Control":"private, no-store"}});
  // Do not expose a public Storage URL or a long-lived token.
  const {data,error:signError}=await supabase.storage.from("asset-files")
    .createSignedUrl(employee.photo_path,60);
  if(signError||!data)return new NextResponse(null,{status:404,headers:{"Cache-Control":"private, no-store"}});
  const response=NextResponse.redirect(data.signedUrl);
  response.headers.set("Cache-Control","private, no-store");
  return response;
}
