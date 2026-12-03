import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function notifyOnce(admin: ReturnType<typeof createAdminClient>, organizationId:string, profileId:string, title:string, body:string, link:string){
  const {data:existing}=await admin.from("notifications").select("id").eq("organization_id",organizationId).eq("profile_id",profileId).eq("title",title).is("read_at",null).limit(1);
  if(existing?.length)return;
  await admin.from("notifications").insert({organization_id:organizationId,profile_id:profileId,title,body,link});
}

export async function GET(request:Request){
  const secret=process.env.CRON_SECRET;
  const auth=request.headers.get("authorization");
  if(!secret || auth!==`Bearer ${secret}`)return NextResponse.json({error:"Unauthorized"},{status:401});
  const admin=createAdminClient();
  const {data:orgs,error}=await admin.from("organizations").select("id");
  if(error)throw error;
  let notifications=0;
  for(const org of orgs??[]){
    const [{data:profiles},{data:assets},{data:stock},{count:pending}]=await Promise.all([
      admin.from("profiles").select("id").eq("organization_id",org.id).in("role",["super_admin","asset_admin"]).eq("active",true),
      admin.from("assets").select("id,warranty_until").eq("organization_id",org.id).not("warranty_until","is",null),
      admin.from("inventory_items").select("id,quantity_on_hand,reorder_level").eq("organization_id",org.id),
      admin.from("asset_requests").select("id",{count:"exact",head:true}).eq("organization_id",org.id).eq("status","submitted"),
    ]);
    const soon=(assets??[]).filter(a=>{const days=(new Date(a.warranty_until!).getTime()-Date.now())/86400000;return days>=0&&days<=90;}).length;
    const low=(stock??[]).filter(i=>Number(i.quantity_on_hand)<=Number(i.reorder_level)).length;
    for(const p of profiles??[]){
      if(soon){await notifyOnce(admin,org.id,p.id,"Warranty attention",`${soon} asset warranty dates are within 90 days.`,"/reports");notifications++;}
      if(low){await notifyOnce(admin,org.id,p.id,"Low stock attention",`${low} stock items are at or below reorder level.`,"/inventory");notifications++;}
      if(pending){await notifyOnce(admin,org.id,p.id,"Requests waiting for review",`${pending} asset requests are awaiting approval.`,"/requests");notifications++;}
    }
  }
  return NextResponse.json({status:"ok",organizations:orgs?.length??0,signals:notifications,timestamp:new Date().toISOString()},{headers:{"cache-control":"no-store"}});
}
