"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireManager,requireProfile,requireSuperAdmin,requireTenantProfile } from "@/lib/auth";
import { slugify } from "@/lib/utils";
export type AuthState={error?:string};

function parseCsvLine(line:string){
  const out:string[]=[];let cell="",quoted=false;
  for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){out.push(cell.trim());cell='';}else cell+=ch;}
  out.push(cell.trim());return out;
}
const loginSchema=z.object({email:z.string().email(),password:z.string().min(6)});
export async function loginAction(_:AuthState,formData:FormData):Promise<AuthState>{const parsed=loginSchema.safeParse({email:formData.get("email"),password:formData.get("password")});if(!parsed.success)return{error:"Masukkan email dan password yang valid."};if(isDemoMode()){if(parsed.data.email!=="admin@assetflow.local"||parsed.data.password!=="Demo123!")return{error:"Demo login tidak valid. Gunakan akun yang tercantum di halaman."};const store=await cookies();store.set("assetflow-demo-session","1",{httpOnly:true,sameSite:"lax",secure:(process.env.NEXT_PUBLIC_APP_URL??"").startsWith("https://"),path:"/",maxAge:60*60*8});redirect("/dashboard?loggedIn=1");}const s=await createClient();const {error}=await s.auth.signInWithPassword(parsed.data);if(error)return{error:"Email atau password salah."};redirect("/dashboard?loggedIn=1");}
export async function logoutAction(){if(isDemoMode()){const store=await cookies();store.delete("assetflow-demo-session");}else{const s=await createClient();await s.auth.signOut();}redirect("/login?loggedOut=1");}

export async function signupAction(formData:FormData){if(isDemoMode()||process.env.ASSETFLOW_ALLOW_SELF_SIGNUP!=="true")redirect("/login");const parsed=z.object({full_name:z.string().min(2),email:z.string().email(),password:z.string().min(10).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/)}).safeParse(Object.fromEntries(formData));if(!parsed.success)redirect("/signup?error=signup-failed");const d=parsed.data;const s=await createClient();const appUrl=process.env.NEXT_PUBLIC_APP_URL??"http://localhost:3000";const {error}=await s.auth.signUp({email:d.email,password:d.password,options:{data:{full_name:d.full_name},emailRedirectTo:`${appUrl}/auth/callback?next=/onboarding`}});if(error){console.error("Signup failed:",error.message);redirect("/signup?error=signup-failed");}redirect("/login?checkEmail=1");}

export async function requestPasswordResetAction(
  formData: FormData
) {
  if (isDemoMode()) redirect("/login");

  const parsed = z.string().email().safeParse(
    formData.get("email")
  );

  if (!parsed.success) {
    redirect("/forgot-password?error=invalid-email");
  }

  const supabase = await createClient();

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, "");

  const redirectTo =
    `${appUrl}/auth/callback` +
    "?next=/auth/update-password";

  const { error } =
    await supabase.auth.resetPasswordForEmail(
      parsed.data,
      { redirectTo }
    );

  if (error) {
    console.error(
      "[AssetFlow] Reset request failed:",
      error.message
    );

    redirect("/forgot-password?error=send-failed");
  }

  redirect("/login?resetSent=1");
}

export async function updatePasswordAction(
  formData: FormData
) {
  if (isDemoMode()) redirect("/login");

  const parsed = z
    .string()
    .min(10)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/)
    .safeParse(formData.get("password"));

  if (!parsed.success) {
    redirect("/auth/update-password?authError=1");
  }

  const supabase = await createClient();

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login?authError=1");
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data,
  });

  if (error) {
    console.error(
      "[AssetFlow] Password update failed:",
      error.message
    );

    redirect("/auth/update-password?authError=1");
  }

  const { error: signOutError } =
    await supabase.auth.signOut();

  if (signOutError) {
    console.error(
      "[AssetFlow] Sign out failed:",
      signOutError.message
    );
  }

  redirect("/login?passwordUpdated=1");
}


export async function createOrganizationAction(formData:FormData){const p=await requireProfile();if(isDemoMode())redirect("/dashboard?demoMutation=1");if(p.organization_id)redirect("/dashboard");const data=z.object({name:z.string().min(2).max(100),slug:z.string().min(2).max(48).optional()}).parse(Object.fromEntries(formData));const s=await createClient();const slug=slugify(data.slug||data.name);const {error}=await s.rpc("bootstrap_organization",{p_name:data.name,p_slug:slug});if(error)throw error;redirect("/dashboard?orgCreated=1");}

const assetSchema=z.object({asset_tag:z.string().trim().max(40).optional(),name:z.string().min(2),serial_number:z.string().optional(),brand:z.string().optional(),model:z.string().optional(),category_id:z.string().uuid().optional().or(z.literal("")),location_id:z.string().uuid().optional().or(z.literal("")),vendor_id:z.string().uuid().optional().or(z.literal("")),condition:z.enum(["new","good","fair","poor","repair"]),purchase_date:z.string().optional(),purchase_price:z.coerce.number().nonnegative().optional(),warranty_until:z.string().optional(),po_number:z.string().optional(),notes:z.string().optional()});
async function isValidAssetPhoto(file:File):Promise<boolean>{
 if(!file.size||file.size>4_000_000||!["image/jpeg","image/png","image/webp"].includes(file.type))return false;
 const b=new Uint8Array(await file.slice(0,16).arrayBuffer());
 if(file.type==="image/jpeg")return b[0]===0xff&&b[1]===0xd8&&b[2]===0xff;
 if(file.type==="image/png")return [137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v);
 return [82,73,70,70].every((v,i)=>b[i]===v)&&[87,69,66,80].every((v,i)=>b[i+8]===v);
}
async function storeAssetPhoto(s:Awaited<ReturnType<typeof createClient>>,p:{organization_id?:string|null;id:string},assetId:string,file:File):Promise<boolean>{
  if(!file.size)return true;
  if(!await isValidAssetPhoto(file))return false;
  const extension=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
  const path=`${p.organization_id}/${assetId}/photos/${crypto.randomUUID()}.${extension}`;
  const {error:uploadError}=await s.storage.from("asset-files").upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError){console.error("Photo upload failed",uploadError.message);return false;}
  const {error:saveError}=await s.from("assets").update({image_path:path}).eq("id",assetId).eq("organization_id",p.organization_id!);
  if(saveError){await s.storage.from("asset-files").remove([path]);console.error("Photo save failed",saveError.message);return false;}
  const {error:attachmentError}=await s.from("asset_attachments").insert({organization_id:p.organization_id,asset_id:assetId,file_name:file.name,storage_path:path,mime_type:file.type,size_bytes:file.size,uploaded_by:p.id});
  if(attachmentError)console.error("Asset photo attachment metadata warning",attachmentError.message);
  const {error:auditError}=await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"asset",entity_id:assetId,action:"photo_uploaded",metadata:{mime_type:file.type,size_bytes:file.size}});
  if(auditError)console.error("Asset photo audit metadata warning",auditError.message);
  return true;
}

export async function createAssetAction(formData:FormData){
  const p=await requireManager();
  if(isDemoMode())redirect("/assets?demoMutation=1");
  const d=assetSchema.parse(Object.fromEntries(formData));
  const rawEmployee=String(formData.get("employee_id")??"");
  const employeeId=rawEmployee?z.string().uuid().parse(rawEmployee):null;
  const photo=formData.get("asset_photo");
  if(photo instanceof File && photo.size && !(await isValidAssetPhoto(photo)))
    redirect("/assets/new?error=invalid-photo");
  const s=await createClient();
  const payload={...d,asset_tag:d.asset_tag?.trim().toUpperCase()||null,organization_id:p.organization_id,serial_number:d.serial_number||null,brand:d.brand||null,model:d.model||null,category_id:d.category_id||null,location_id:d.location_id||null,vendor_id:d.vendor_id||null,purchase_date:d.purchase_date||null,purchase_price:d.purchase_price??null,warranty_until:d.warranty_until||null,po_number:d.po_number||null,notes:d.notes||null,created_by:p.id,updated_by:p.id};
  let assetId:string;
  if(employeeId){
    const {data,error}=await s.rpc("register_asset_and_assign",{p_asset:payload,p_employee_id:employeeId,p_notes:"Assigned during asset registration"});
    if(error){if(error.code==="23505")redirect("/assets/new?error=duplicate-tag");console.error("Asset immediate assignment failed",error.message);redirect("/assets/new?error=assignment");}
    assetId=String(data);
  }else{
    const {data,error}=await s.from("assets").insert(payload).select("id").single();
    if(error){if(error.code==="23505")redirect("/assets/new?error=duplicate-tag");throw error;}
    assetId=data.id;
    await s.from("asset_events").insert({organization_id:p.organization_id,asset_id:assetId,event_type:"registered",to_status:"available",actor_id:p.id,notes:"Asset registered"});
    await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"asset",entity_id:assetId,action:"create"});
  }
  const photoSaved=photo instanceof File && photo.size?await storeAssetPhoto(s,p,assetId,photo):true;
  revalidatePath("/assets");revalidatePath("/assignments");
  redirect(`/assets/${assetId}?created=1${employeeId?"&assigned=1":""}${!photoSaved?"&photoFailed=1":""}`);
}

export async function uploadAssetPhotoAction(formData:FormData){
  const p=await requireManager();
  const id=z.string().uuid().parse(formData.get("asset_id"));
  if(isDemoMode())redirect(`/assets/${id}?demoMutation=1`);
  const file=formData.get("asset_photo");
  if(!(file instanceof File)||!file.size)redirect(`/assets/${id}?photoFailed=1`);
  const s=await createClient();
  const {data:asset,error}=await s.from("assets").select("id").eq("id",id).eq("organization_id",p.organization_id!).single();
  if(error||!asset)throw new Error("Aset tidak ditemukan pada organisasi ini");
  const saved=await storeAssetPhoto(s,p,id,file);
  revalidatePath(`/assets/${id}`);
  redirect(`/assets/${id}?${saved?"photoUploaded":"photoFailed"}=1`);
}

export async function updateAssetAction(formData:FormData){
 const p=await requireManager();const raw=String(formData.get("id")??"");
 if(isDemoMode())redirect(`/assets/${raw}?demoMutation=1`);
 const id=z.string().uuid().parse(raw);
 const d=assetSchema.parse(Object.fromEntries(formData));
 const photo=formData.get("asset_photo");
 if(photo instanceof File&&photo.size&&!(await isValidAssetPhoto(photo)))
   redirect(`/assets/${id}/edit?error=invalid-photo`);
 const s=await createClient();
 if(d.asset_tag&&d.asset_tag.trim()&&p.role!=="super_admin")redirect(`/assets/${id}/edit?error=forbidden-tag`);
 const {data:current,error:lookupError}=await s.from("assets").select("id,archived_at").eq("id",id).eq("organization_id",p.organization_id!).maybeSingle();
 if(lookupError||!current)throw new Error("Asset tidak ditemukan dalam perusahaan ini");
 if(current.archived_at)redirect(`/assets/${id}?error=archived`);
 const {asset_tag,...editFields}=d;
 const tagUpdate=asset_tag?.trim()?{asset_tag:asset_tag.trim().toUpperCase()}:{};
 const {error}=await s.from("assets").update({...editFields,...tagUpdate,serial_number:d.serial_number||null,brand:d.brand||null,model:d.model||null,category_id:d.category_id||null,location_id:d.location_id||null,vendor_id:d.vendor_id||null,purchase_date:d.purchase_date||null,purchase_price:d.purchase_price??null,warranty_until:d.warranty_until||null,po_number:d.po_number||null,notes:d.notes||null,updated_by:p.id}).eq("id",id).eq("organization_id",p.organization_id!);
 if(error){if(error.code==="23505")redirect(`/assets/${id}/edit?error=duplicate-tag`);throw error;}
 await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"asset",entity_id:id,action:"update"});
 const photoSaved=photo instanceof File&&photo.size?await storeAssetPhoto(s,p,id,photo):true;
 revalidatePath(`/assets/${id}`);revalidatePath("/assets");
 redirect(`/assets/${id}?updated=1${!photoSaved?"&photoFailed=1":""}${photo instanceof File&&photo.size&&photoSaved?"&photoUploaded=1":""}`);
}

export async function archiveAssetAction(formData:FormData){
 const p=await requireManager();const assetId=z.string().uuid().parse(formData.get("asset_id"));
 if(isDemoMode())redirect("/assets?demoMutation=1");
 const s=await createClient();const {error}=await s.rpc("archive_asset",{p_asset_id:assetId});
 if(error){console.error("Asset archival rejected:",error.message);redirect(`/assets/${assetId}?archiveError=1`);}
 revalidatePath("/assets");revalidatePath("/dashboard");redirect("/assets?archived=1");
}

export async function restoreAssetAction(formData:FormData){
 await requireManager();const assetId=z.string().uuid().parse(formData.get("asset_id"));
 if(isDemoMode())redirect("/assets?demoMutation=1");
 const s=await createClient();const {error}=await s.rpc("restore_asset",{p_asset_id:assetId});
 if(error){console.error("Asset restore rejected:",error.message);redirect(`/assets/${assetId}?restoreError=1`);}
 revalidatePath("/assets");revalidatePath("/dashboard");redirect(`/assets/${assetId}?restored=1`);
}

/** Photo paths stay private and organization-scoped; never store a public image URL. */
async function saveEmployeePhoto(
  s:Awaited<ReturnType<typeof createClient>>,
  profile:{organization_id?:string|null;id:string},
  employeeId:string,
  file:File,
  oldPath:string|null=null
):Promise<boolean>{
  if(!(await isValidAssetPhoto(file)))return false;
  const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
  const path=`${profile.organization_id}/employees/${employeeId}/profile/${crypto.randomUUID()}.${ext}`;
  const {error:uploadError}=await s.storage.from("asset-files").upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError){console.error("Employee photo upload:",uploadError.message);return false;}
  const {data:updated,error:dbError}=await s.from("employees")
    .update({photo_path:path}).eq("id",employeeId).eq("organization_id",profile.organization_id!).select("id").maybeSingle();
  if(dbError||!updated){
    await s.storage.from("asset-files").remove([path]);
    console.error("Employee photo metadata:",dbError?.message??"Employee unavailable");
    return false;
  }
  const {error:auditError}=await s.from("audit_logs").insert({organization_id:profile.organization_id,actor_id:profile.id,entity_type:"employee",entity_id:employeeId,action:"photo_updated",metadata:{mime_type:file.type,size_bytes:file.size}});
  if(auditError)console.error("Employee photo audit:",auditError.message);
  // Clean up old private image only AFTER the new path is committed.
  if(oldPath&&oldPath!==path){
    const {error:removeError}=await s.storage.from("asset-files").remove([oldPath]);
    if(removeError)console.error("Old employee photo cleanup:",removeError.message);
  }
  return true;
}

const employeeSchema=z.object({
  employee_code:z.string().trim().min(2).max(40),
  full_name:z.string().trim().min(2),
  email:z.string().trim().email(),
  department:z.string().optional(),
  title:z.string().optional()
});
export async function createEmployeeAction(formData:FormData){
  const p=await requireManager();
  if(isDemoMode())redirect("/employees?demoMutation=1");
  const d=employeeSchema.parse(Object.fromEntries(formData));
  const photo=formData.get("employee_photo");
  if(photo instanceof File && photo.size && !(await isValidAssetPhoto(photo)))redirect("/employees?error=invalid-photo");
  const employeeCode=d.employee_code.toUpperCase();
  const s=await createClient();
  const {data:inserted,error}=await s.from("employees").insert({
    ...d,
    employee_code:employeeCode,
    email:d.email.toLowerCase(),
    organization_id:p.organization_id,
    department:d.department||null,
    title:d.title||null
  }).select("id").single();
  if(error){
    // 23505: PostgreSQL unique_violation. Keep tenant-scoped constraints intact.
    if(error.code==="23505" && error.message.includes("employees_org_code_uidx")){
      redirect(`/employees?error=duplicate-code&code=${encodeURIComponent(employeeCode)}`);
    }
    if(error.code==="23505" && error.message.includes("employees_org_email_uidx")){
      redirect("/employees?error=duplicate-email");
    }
    throw error;
  }
  const saved=photo instanceof File && photo.size
    ? await saveEmployeePhoto(s,p,inserted.id,photo):true;
  revalidatePath("/employees");
  redirect(`/employees?created=1${saved?"":"&photoFailed=1"}`);
}


export async function updateEmployeeAction(
  formData: FormData
) {
  const p = await requireManager();

  if (isDemoMode()) {
    redirect("/employees?demoMutation=1");
  }

  const id = z.string().uuid().parse(
    formData.get("employee_id")
  );

  const d = employeeSchema.parse(
    Object.fromEntries(formData)
  );

  const photo = formData.get("employee_photo");

  if (
    photo instanceof File &&
    photo.size > 0 &&
    !(await isValidAssetPhoto(photo))
  ) {
    redirect("/employees?error=invalid-photo");
  }

  const removePhoto =
    String(formData.get("remove_employee_photo") ?? "") ===
    "true";

  if (
    removePhoto &&
    photo instanceof File &&
    photo.size > 0
  ) {
    redirect("/employees?error=photo-conflict");
  }

  const s = await createClient();

  // Cek karyawan dalam organisasi sendiri
  const { data: current, error: currentError } = await s
    .from("employees")
    .select("id,photo_path,active")
    .eq("id", id)
    .eq("organization_id", p.organization_id!)
    .maybeSingle();

  if (currentError || !current) {
    redirect("/employees?error=not-found");
  }

  // Perbarui data master TANPA mengubah active
  const { data: updated, error } = await s
    .from("employees")
    .update({
      employee_code: d.employee_code
        .trim()
        .toUpperCase(),
      full_name: d.full_name.trim(),
      email: d.email.trim().toLowerCase(),
      department: d.department?.trim() || null,
      title: d.title?.trim() || null,
    })
    .eq("id", id)
    .eq("organization_id", p.organization_id!)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      redirect("/employees?error=duplicate-edit");
    }

    console.error(
      "Update employee failed:",
      error.message
    );

    redirect("/employees?error=update-failed");
  }

  if (!updated) {
    redirect("/employees?error=not-found");
  }

  // Audit perubahan data
  const { error: auditError } = await s
    .from("audit_logs")
    .insert({
      organization_id: p.organization_id,
      actor_id: p.id,
      entity_type: "employee",
      entity_id: id,
      action: "update",
    });

  if (auditError) {
    console.error(
      "Employee update audit:",
      auditError.message
    );
  }

  let photoFailed = false;

  // Upload atau ganti foto
  if (photo instanceof File && photo.size > 0) {
    photoFailed = !(
      await saveEmployeePhoto(
        s,
        p,
        id,
        photo,
        current.photo_path ?? null
      )
    );
  }

  // Hapus foto jika diminta
  else if (removePhoto && current.photo_path) {
    const { data: cleared, error: removeDbError } =
      await s
        .from("employees")
        .update({ photo_path: null })
        .eq("id", id)
        .eq("organization_id", p.organization_id!)
        .select("id")
        .maybeSingle();

    if (removeDbError || !cleared) {
      photoFailed = true;

      console.error(
        "Remove employee photo:",
        removeDbError?.message ?? "Update failed"
      );
    } else {
      const { error: removeFileError } =
        await s.storage
          .from("asset-files")
          .remove([current.photo_path]);

      if (removeFileError) {
        console.error(
          "Old photo cleanup:",
          removeFileError.message
        );
      }

      const { error: photoAuditError } = await s
        .from("audit_logs")
        .insert({
          organization_id: p.organization_id,
          actor_id: p.id,
          entity_type: "employee",
          entity_id: id,
          action: "photo_removed",
        });

      if (photoAuditError) {
        console.error(
          "Photo removal audit:",
          photoAuditError.message
        );
      }
    }
  }

  revalidatePath("/employees");

  redirect(
    `/employees?updated=1${
      photoFailed ? "&photoFailed=1" : ""
    }`
  );
}

export async function archiveEmployeesAction(formData:FormData){
 await requireManager();if(isDemoMode())redirect("/employees?demoMutation=1");
 const ids=formData.getAll("employee_ids").map(v=>z.string().uuid().parse(v));
 if(!ids.length)redirect("/employees?error=noselection");
 if(ids.length>100)redirect("/employees?error=too-many");
 const s=await createClient();const {data,error}=await s.rpc("archive_employees",{p_employee_ids:ids});
 if(error){console.error("Employee archive blocked",error.message);redirect("/employees?error=archive-blocked");}
 revalidatePath("/employees");redirect(`/employees?archived=${data??1}`);
}
export async function archiveEmployeeAction(formData:FormData){
 await requireManager();if(isDemoMode())redirect("/employees?demoMutation=1");
 const id=z.string().uuid().parse(formData.get("employee_id"));
 const s=await createClient();const {error}=await s.rpc("archive_employees",{p_employee_ids:[id]});
 if(error){console.error("Employee archive blocked",error.message);redirect("/employees?error=archive-blocked");}
 revalidatePath("/employees");redirect("/employees?archived=1");
}
export async function updateLocationAction(formData:FormData){
 const p=await requireManager();if(isDemoMode())redirect("/locations?demoMutation=1");
 const d=z.object({id:z.string().uuid(),code:z.string().trim().min(2).max(10),name:z.string().trim().min(2).max(120)}).parse(Object.fromEntries(formData));
 const s=await createClient();const {data,error}=await s.from("locations").update({code:d.code.toUpperCase(),name:d.name}).eq("id",d.id).eq("organization_id",p.organization_id!).select("id").single();
 if(error){if(error.code==="23505")redirect("/locations?error=duplicate");throw error;}
 if(!data)redirect("/locations?error=not-found");
 await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"location",entity_id:d.id,action:"update"});
 revalidatePath("/locations");redirect("/locations?updated=1");
}
export async function deleteLocationAction(formData:FormData){
 await requireManager();if(isDemoMode())redirect("/locations?demoMutation=1");
 const id=z.string().uuid().parse(formData.get("id"));const s=await createClient();const {error}=await s.rpc("delete_location_if_unused",{p_id:id});
 if(error){console.error("Location deletion blocked",error.message);redirect("/locations?error=in-use");}
 revalidatePath("/locations");redirect("/locations?deleted=1");
}
export async function updateCategoryAction(formData:FormData){
 const p=await requireManager();if(isDemoMode())redirect("/categories?demoMutation=1");
 const d=z.object({id:z.string().uuid(),name:z.string().trim().min(2).max(80)}).parse(Object.fromEntries(formData));
 const s=await createClient();const {data,error}=await s.from("asset_categories").update({name:d.name}).eq("id",d.id).eq("organization_id",p.organization_id!).select("id").single();
 if(error){if(error.code==="23505")redirect("/categories?error=duplicate");throw error;}
 if(!data)redirect("/categories?error=not-found");
 await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"category",entity_id:d.id,action:"update"});
 revalidatePath("/categories");redirect("/categories?updated=1");
}
export async function deleteCategoryAction(formData:FormData){
 await requireManager();if(isDemoMode())redirect("/categories?demoMutation=1");
 const id=z.string().uuid().parse(formData.get("id"));const s=await createClient();const {error}=await s.rpc("delete_category_if_unused",{p_id:id});
 if(error){console.error("Category deletion blocked",error.message);redirect("/categories?error=in-use");}
 revalidatePath("/categories");redirect("/categories?deleted=1");
}
export async function assignAssetAction(formData:FormData){await requireManager();const raw=String(formData.get("asset_id")??"");if(isDemoMode())redirect(`/assets/${raw}?demoMutation=1`);const assetId=z.string().uuid().parse(raw),employeeId=z.string().uuid().parse(formData.get("employee_id")),notes=z.string().optional().parse(formData.get("notes"))||null,condition=z.enum(["new","good","fair","poor","repair"]).catch("good").parse(formData.get("condition_out"));const s=await createClient();const {error}=await s.rpc("assign_asset",{p_asset_id:assetId,p_employee_id:employeeId,p_notes:notes,p_condition_out:condition});if(error){console.error("Assign asset failed:",error.message);redirect(`/assets/${assetId}?error=action-failed`);}revalidatePath(`/assets/${assetId}`);revalidatePath("/assignments");redirect(`/assets/${assetId}?assigned=1`);}
export async function returnAssetAction(formData:FormData){await requireManager();const raw=String(formData.get("asset_id")??"");if(isDemoMode())redirect(`/assets/${raw}?demoMutation=1`);const assetId=z.string().uuid().parse(raw),condition=z.enum(["new","good","fair","poor","repair"]).parse(formData.get("condition")),notes=z.string().optional().parse(formData.get("notes"))||null;const s=await createClient();const {error}=await s.rpc("return_asset",{p_asset_id:assetId,p_condition:condition,p_notes:notes});if(error){console.error("Return asset failed:",error.message);redirect(`/assets/${assetId}?error=action-failed`);}revalidatePath(`/assets/${assetId}`);revalidatePath("/assignments");redirect(`/assets/${assetId}?returned=1`);}
export async function setAssetStatusAction(formData:FormData){await requireManager();const raw=String(formData.get("asset_id")??"");if(isDemoMode())redirect(`/assets/${raw}?demoMutation=1`);const assetId=z.string().uuid().parse(raw),status=z.enum(["available","maintenance","retired","lost"]).parse(formData.get("status")),notes=z.string().optional().parse(formData.get("notes"))||null;const s=await createClient();const {error}=await s.rpc("set_asset_status",{p_asset_id:assetId,p_status:status,p_notes:notes});if(error){console.error("Set asset status failed:",error.message);redirect(`/assets/${assetId}?error=action-failed`);}revalidatePath(`/assets/${assetId}`);redirect(`/assets/${assetId}?statusChanged=1`);}



export async function setEmployeeActiveAction(
  formData: FormData
) {
  // Gunakan sistem permission AssetFlow yang sudah ada
  const p = await requireManager();

  if (isDemoMode()) {
    redirect("/employees?demoMutation=1");
  }

  const schema = z.object({
    employee_id: z.string().uuid(),
    next_active: z.enum(["true", "false"]),
  });

  const parsed = schema.safeParse(
    Object.fromEntries(formData)
  );

  if (!parsed.success) {
    redirect("/employees?statusError=not-found");
  }

  const { employee_id, next_active } = parsed.data;
  const activate = next_active === "true";

  const s = await createClient();

  // Periksa karyawan dan organisasi
  const { data: employee, error: lookupError } =
    await s
      .from("employees")
      .select("id,active")
      .eq("id", employee_id)
      .eq("organization_id", p.organization_id!)
      .maybeSingle();

  if (lookupError || !employee) {
    redirect("/employees?statusError=not-found");
  }

  // Tidak perlu update jika status sudah sama
  if (employee.active === activate) {
    revalidatePath("/employees");
    redirect("/employees");
  }

  if (!activate) {
    // Penonaktifan tetap menggunakan RPC lama.
    // RPC ini menjaga aturan aset dan akun login.
    const { error } = await s.rpc(
      "archive_employees",
      {
        p_employee_ids: [employee_id],
      }
    );

    if (error) {
      console.error(
        "Employee deactivation blocked:",
        error.message
      );

      redirect("/employees?error=archive-blocked");
    }
  } else {
    // Aktifkan kembali karyawan nonaktif
    const { data: updated, error } = await s
      .from("employees")
      .update({
        active: true,
      })
      .eq("id", employee_id)
      .eq("organization_id", p.organization_id!)
      .eq("active", false)
      .select("id")
      .maybeSingle();

    if (error || !updated) {
      console.error(
        "Employee reactivation failed:",
        error?.message ?? "No record updated"
      );

      redirect("/employees?statusError=restore-failed");
    }

    // Audit reaktivasi
    const { error: auditError } = await s
      .from("audit_logs")
      .insert({
        organization_id: p.organization_id,
        actor_id: p.id,
        entity_type: "employee",
        entity_id: employee_id,
        action: "reactivated",
      });

    if (auditError) {
      console.error(
        "Employee activation audit:",
        auditError.message
      );
    }
  }

  revalidatePath("/employees");
  revalidatePath("/dashboard");
  revalidatePath("/assignments");

  redirect(
    `/employees?employeeStatus=${
      activate ? "activated" : "deactivated"
    }`
  );
}




export async function inviteUserAction(formData:FormData){const p=await requireSuperAdmin();if(isDemoMode())redirect("/settings/users?demoMutation=1");const d=z.object({email:z.string().email(),full_name:z.string().min(2),role:z.enum(["super_admin","asset_admin","viewer"]),department:z.string().optional(),employee_id:z.string().uuid().optional().or(z.literal(""))}).parse(Object.fromEntries(formData));const admin=createAdminClient();const appUrl=process.env.NEXT_PUBLIC_APP_URL??"http://localhost:3000";const {data:invite,error}=await admin.auth.admin.inviteUserByEmail(d.email,{data:{full_name:d.full_name,organization_id:p.organization_id},redirectTo:`${appUrl}/auth/callback?next=/dashboard`});if(error){console.error("Invite user failed:",error.message);redirect("/settings/users?error=invite-failed");}if(invite.user)await admin.from("profiles").upsert({id:invite.user.id,full_name:d.full_name,role:d.role,department:d.department||null,active:true,organization_id:p.organization_id,employee_id:d.employee_id||null});revalidatePath("/settings/users");redirect("/settings/users?invited=1");}

export async function updateUserAccessAction(formData:FormData){
  const adminProfile=await requireSuperAdmin();
  if(isDemoMode())redirect("/settings/users?demoMutation=1");
  const d=z.object({profile_id:z.string().uuid(),role:z.enum(["super_admin","asset_admin","viewer"]),employee_id:z.union([z.string().uuid(),z.literal("")]),active:z.enum(["true","false"])}).parse(Object.fromEntries(formData));
  if(d.profile_id===adminProfile.id && (d.role!=="super_admin"||d.active!=="true"))redirect("/settings/users?error=self-demote");
  const s=await createClient();
  if(d.employee_id){const {data:employee,error:empError}=await s.from("employees").select("id").eq("id",d.employee_id).eq("organization_id",adminProfile.organization_id!).single();if(empError||!employee)redirect("/settings/users?error=access-failed");}
  const {data:updated,error}=await s.from("profiles").update({role:d.role,employee_id:d.employee_id||null,active:d.active==="true"}).eq("id",d.profile_id).eq("organization_id",adminProfile.organization_id!).select("id").single();
  if(error||!updated){console.error("Update user access failed:",error?.message);redirect("/settings/users?error=access-failed");}
  const {error:auditError}=await s.from("audit_logs").insert({organization_id:adminProfile.organization_id,actor_id:adminProfile.id,entity_type:"profile",entity_id:d.profile_id,action:"access_changed",metadata:{role:d.role,active:d.active,employee_id:d.employee_id||null}});
  if(auditError)console.error("User access audit warning:",auditError.message);
  revalidatePath("/settings/users");redirect("/settings/users?accessUpdated=1");
}


export async function createRequestAction(formData: FormData) {
  const p = await requireTenantProfile();

  if (isDemoMode()) {
    redirect("/requests?demoMutation=1");
  }

  const schema = z.object({
    requester_id: z.string().uuid().optional().or(z.literal("")),
    category_id: z.string().uuid().optional().or(z.literal("")),
    requested_asset_name: z.string().trim().min(2),
    justification: z.string().trim().min(5),
    priority: z.enum(["low", "medium", "high", "critical"]),
    needed_by: z.string().optional(),
  });

  
const validation = schema.safeParse(
  Object.fromEntries(formData)
);

if (!validation.success) {
  const invalidJustification = validation.error.issues.some(
    (issue) => issue.path[0] === "justification"
  );

  redirect(
    invalidJustification
      ? "/requests?error=invalid-justification"
      : "/requests?error=invalid-request"
  );
}

const d = validation.data;


  // Employee hanya dapat mengajukan atas nama dirinya sendiri.
  const requesterId =
    (p.role === "viewer" ? p.employee_id : d.requester_id) || null;

  if (!requesterId) {
    redirect("/requests?error=no-employee-link");
  }

  const s = await createClient();

  // 1. Simpan permintaan dan ambil ID record baru.
  const { data: request, error: requestError } = await s
    .from("asset_requests")
    .insert({
      organization_id: p.organization_id,
      requester_id: requesterId,
      category_id: d.category_id || null,
      requested_asset_name: d.requested_asset_name,
      justification: d.justification,
      priority: d.priority,
      needed_by: d.needed_by || null,
      status: "submitted",
      created_by: p.id,
    })
    .select("id")
    .single();

  if (requestError || !request) {
    console.error(
      "Create request failed:",
      requestError?.message ?? "No record returned"
    );

    redirect("/requests?error=invalid-request");
  }

  // 2. Catat aktivitas pembuatan request.
  // const { error: auditError } = await s
  //   .from("audit_logs")
  //   .insert({
  //     organization_id: p.organization_id,
  //     actor_id: p.id,
  //     entity_type: "request",
  //     entity_id: request.id,
  //     action: "create",
  //     metadata: {
  //       requester_id: requesterId,
  //       status: "submitted",
  //       priority: d.priority,
  //     },
  //   });



  // 3. Perbarui halaman yang menggunakan data permintaan.
  revalidatePath("/requests");
  revalidatePath("/my-dashboard");

  redirect("/requests?created=1");
}


export async function reviewRequestAction(
  formData: FormData
) {
  const p = await requireManager();

  if (isDemoMode()) {
    redirect("/requests?demoMutation=1");
  }

  const schema = z.object({
    request_id: z.string().uuid(),
    decision: z.enum(["approved", "rejected"]),
    rejection_reason: z.string().optional(),
  });

  const d = schema.parse({
    request_id: formData.get("request_id"),
    decision: formData.get("decision"),
    rejection_reason: String(
      formData.get("rejection_reason") ?? ""
    ),
  });

  const isRejected = d.decision === "rejected";
  const reason = (
    d.rejection_reason ?? ""
  ).trim();

  // Validasi di server, bukan hanya pada modal.
  if (
    isRejected &&
    (reason.length < 10 || reason.length > 1000)
  ) {
    redirect("/requests?error=invalid-rejection");
  }

  const s = await createClient();
  const now = new Date().toISOString();

  const { data: updated, error } = await s
    .from("asset_requests")
    .update({
      status: d.decision,
      approver_id: p.id,
      approved_at: isRejected ? null : now,
      rejected_at: isRejected ? now : null,
      rejection_reason: isRejected ? reason : null,
    })
    .eq("id", d.request_id)
    .eq("organization_id", p.organization_id!)
    .eq("status", "submitted")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(
      "Review request failed:",
      error.message
    );
    throw new Error(
      "Gagal memproses keputusan permintaan aset."
    );
  }

  if (!updated) {
    redirect("/requests?error=not-submitted");
  }

  // Audit keputusan IT Admin
  const { error: auditError } = await s
    .from("audit_logs")
    .insert({
      organization_id: p.organization_id,
      actor_id: p.id,
      entity_type: "request",
      entity_id: d.request_id,
      action: d.decision,
      metadata: {
        decision: d.decision,
        ...(isRejected
          ? { rejection_reason: reason }
          : {}),
      },
    });

  if (auditError) {
    // Status mungkin sudah berhasil berubah.
    // Jangan mencoba memproses keputusan ulang.
    console.error(
      "Request review audit failed:",
      auditError.message
    );
  }

  revalidatePath("/requests");

  redirect(
    `/requests?${d.decision}=1${
      auditError ? "&auditWarning=1" : ""
    }`
  );
}

export async function fulfillRequestAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/requests?demoMutation=1");const requestId=z.string().uuid().parse(formData.get("request_id")),assetId=z.string().uuid().parse(formData.get("asset_id"));const s=await createClient();const {data:req,error:reqErr}=await s.from("asset_requests").select("request_no,requester_id,status").eq("id",requestId).single();if(reqErr||!req||req.status!=="approved")redirect("/requests?error=fulfill-failed");const {data:asset,error:assetErr}=await s.from("assets").select("condition,status").eq("id",assetId).single();if(assetErr||!asset||asset.status!=="available")redirect("/requests?error=fulfill-failed");const {error:assignErr}=await s.rpc("assign_asset",{p_asset_id:assetId,p_employee_id:req.requester_id,p_notes:`Fulfilled ${req.request_no}`,p_condition_out:asset.condition});if(assignErr){console.error("Fulfill assign failed:",assignErr.message);redirect("/requests?error=fulfill-failed");}const {error}=await s.from("asset_requests").update({status:"fulfilled",fulfilled_asset_id:assetId}).eq("id",requestId);if(error){console.error("Fulfill status update failed:",error.message);redirect("/requests?error=fulfill-failed");}await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"request",entity_id:requestId,action:"fulfill",metadata:{asset_id:assetId}});revalidatePath("/requests");revalidatePath("/assets");redirect("/requests?fulfilled=1");}

export async function createMaintenanceAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/maintenance?demoMutation=1");const d=z.object({asset_id:z.string().uuid(),title:z.string().min(3),description:z.string().optional(),priority:z.enum(["low","medium","high","critical"]),vendor_id:z.string().uuid().optional().or(z.literal("")),estimated_cost:z.coerce.number().nonnegative().optional()}).parse(Object.fromEntries(formData));const s=await createClient();const {data,error}=await s.from("maintenance_tickets").insert({organization_id:p.organization_id,asset_id:d.asset_id,title:d.title,description:d.description||null,priority:d.priority,vendor_id:d.vendor_id||null,estimated_cost:d.estimated_cost||null,created_by:p.id}).select("id").single();if(error){console.error("Create maintenance failed:",error.message);redirect("/maintenance?error=1");}await s.rpc("set_asset_status",{p_asset_id:d.asset_id,p_status:"maintenance",p_notes:`Maintenance ticket ${data.id}`});revalidatePath("/maintenance");redirect("/maintenance?created=1");}
export async function updateMaintenanceAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/maintenance?demoMutation=1");const d=z.object({ticket_id:z.string().uuid(),status:z.enum(["open","diagnosis","waiting_approval","in_repair","completed","cancelled"]),actual_cost:z.coerce.number().nonnegative().optional()}).parse(Object.fromEntries(formData));const s=await createClient();const update:any={status:d.status,actual_cost:d.actual_cost||null};if(d.status==="completed")update.completed_at=new Date().toISOString();const {data,error}=await s.from("maintenance_tickets").update(update).eq("id",d.ticket_id).select("asset_id").single();if(error){console.error("Update maintenance failed:",error.message);redirect("/maintenance?error=1");}if(d.status==="completed"&&data)await s.rpc("set_asset_status",{p_asset_id:data.asset_id,p_status:"available",p_notes:"Maintenance completed"});await s.from("audit_logs").insert({organization_id:p.organization_id,actor_id:p.id,entity_type:"maintenance",entity_id:d.ticket_id,action:`status_${d.status}`});revalidatePath("/maintenance");redirect("/maintenance?updated=1");}

export async function createInventoryItemAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/inventory?demoMutation=1");const d=z.object({sku:z.string().min(2),name:z.string().min(2),unit:z.string().min(1),quantity_on_hand:z.coerce.number().nonnegative(),reorder_level:z.coerce.number().nonnegative(),unit_cost:z.coerce.number().nonnegative().optional(),location_id:z.string().uuid().optional().or(z.literal("")),vendor_id:z.string().uuid().optional().or(z.literal(""))}).parse(Object.fromEntries(formData));const s=await createClient();const {error}=await s.from("inventory_items").insert({...d,organization_id:p.organization_id,unit_cost:d.unit_cost||null,location_id:d.location_id||null,vendor_id:d.vendor_id||null});if(error){if(error.code==="23505")redirect("/inventory?error=duplicate");console.error("Create inventory failed:",error.message);redirect("/inventory?error=1");}revalidatePath("/inventory");redirect("/inventory?created=1");}
export async function adjustInventoryAction(formData:FormData){await requireManager();if(isDemoMode())redirect("/inventory?demoMutation=1");const d=z.object({item_id:z.string().uuid(),quantity:z.coerce.number().int(),reason:z.string().min(2)}).parse(Object.fromEntries(formData));const s=await createClient();const {error}=await s.rpc("adjust_inventory",{p_item_id:d.item_id,p_delta:d.quantity,p_reason:d.reason});if(error){console.error("Adjust inventory failed:",error.message);redirect("/inventory?error=adjust-failed");}revalidatePath("/inventory");redirect("/inventory?adjusted=1");}

export async function createVendorAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/vendors?demoMutation=1");const d=z.object({name:z.string().min(2),email:z.string().email().optional().or(z.literal("")),phone:z.string().optional()}).parse(Object.fromEntries(formData));const s=await createClient();const {error}=await s.from("vendors").insert({organization_id:p.organization_id,name:d.name,email:d.email||null,phone:d.phone||null});if(error){console.error("Create vendor failed:",error.message);redirect("/vendors?error=1");}revalidatePath("/vendors");redirect("/vendors?created=1");}
export async function createLocationAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/locations?demoMutation=1");const d=z.object({code:z.string().min(2).max(10),name:z.string().min(2)}).parse(Object.fromEntries(formData));const s=await createClient();const {error}=await s.from("locations").insert({organization_id:p.organization_id,code:d.code.toUpperCase(),name:d.name});if(error){if(error.code==="23505")redirect("/locations?error=duplicate");throw error;}revalidatePath("/locations");redirect("/locations?created=1");}

export async function updateOrganizationAction(formData:FormData){
  const p=await requireSuperAdmin();
  if(isDemoMode())redirect("/settings/organization?demoMutation=1");
  const d=z.object({
    name:z.string().min(2).max(100),
    asset_prefix:z.string().min(2).max(8).regex(/^[A-Za-z0-9-]+$/),
    primary_color:z.string().regex(/^#[0-9a-fA-F]{6}$/),
    asset_number_mode:z.enum(["automatic","manual","hybrid"]),
    asset_number_padding:z.coerce.number().int().min(3).max(10),
    asset_number_next:z.coerce.number().int().min(1).max(9999999999),
  }).parse(Object.fromEntries(formData));
  const s=await createClient();
  // Do not allow resetting the counter backwards to an older automatic number.
  const {data:current,error:readErr}=await s.from("organizations").select("asset_number_next,asset_prefix").eq("id",p.organization_id!).single();
  if(readErr)throw readErr;
  const {error}=await s.from("organizations").update({
    name:d.name,asset_prefix:d.asset_prefix.toUpperCase(),primary_color:d.primary_color,
    asset_number_mode:d.asset_number_mode,asset_number_padding:d.asset_number_padding,
    asset_number_next:d.asset_prefix.toUpperCase()!==current.asset_prefix ? d.asset_number_next : Math.max(d.asset_number_next,Number(current.asset_number_next??1)),
  }).eq("id",p.organization_id!);
  if(error)throw error;
  revalidatePath("/settings/organization");
  redirect("/settings/organization?updated=1");
}

export async function importAssetsAction(formData:FormData){const p=await requireManager();if(isDemoMode())redirect("/assets/import?demoMutation=1");const file=formData.get("file");if(!(file instanceof File)||file.size===0)redirect("/assets/import?error=csv-empty");if(file.size>2_000_000)redirect("/assets/import?error=csv-too-large");const text=await file.text();const lines=text.replace(/\r/g,"").split("\n").filter(Boolean);if(lines.length<2)redirect("/assets/import?error=csv-empty");if(lines.length>501)redirect("/assets/import?error=csv-too-large");const header=parseCsvLine(lines[0]).map(v=>v.trim().toLowerCase());const required=["name"];for(const key of required)if(!header.includes(key))redirect("/assets/import?error=csv-missing-name");const rows=lines.slice(1).map(line=>{const cells=parseCsvLine(line);return Object.fromEntries(header.map((h,i)=>[h,cells[i]??""])) as any;});const allowed=new Set(["new","good","fair","poor","repair"]);const payload=rows.map((r:any)=>({organization_id:p.organization_id,asset_tag:r.asset_tag?.trim().toUpperCase()||null,name:r.name,serial_number:r.serial_number||null,brand:r.brand||null,model:r.model||null,condition:allowed.has(r.condition)?r.condition:"new",purchase_date:r.purchase_date||null,purchase_price:r.purchase_price?Number(r.purchase_price):null,warranty_until:r.warranty_until||null,po_number:r.po_number||null,notes:r.notes||null,created_by:p.id,updated_by:p.id}));const s=await createClient();const {error}=await s.from("assets").insert(payload);if(error){console.error("Import assets failed:",error.message);redirect("/assets/import?error=import-failed");}revalidatePath("/assets");redirect(`/assets?imported=${payload.length}`);}

export async function uploadAssetAttachmentAction(formData:FormData){const p=await requireManager();const assetId=z.string().uuid().parse(formData.get("asset_id"));if(isDemoMode())redirect(`/assets/${assetId}?demoMutation=1`);const file=formData.get("file");if(!(file instanceof File)||file.size===0||file.size>10_000_000)redirect(`/assets/${assetId}?error=invalid-attachment`);const allowed=["application/pdf","image/png","image/jpeg","text/csv","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.openxmlformats-officedocument.wordprocessingml.document"];if(file.type&&!allowed.includes(file.type))redirect(`/assets/${assetId}?error=invalid-attachment`);const safe=file.name.replace(/[^a-zA-Z0-9._-]+/g,"-").slice(-120);const path=`${p.organization_id}/${assetId}/${Date.now()}-${safe}`;const s=await createClient();const {error:upErr}=await s.storage.from("asset-files").upload(path,file,{contentType:file.type||undefined,upsert:false});if(upErr){console.error("Attachment upload failed:",upErr.message);redirect(`/assets/${assetId}?error=invalid-attachment`);}const {error}=await s.from("asset_attachments").insert({organization_id:p.organization_id,asset_id:assetId,file_name:file.name,storage_path:path,mime_type:file.type||null,size_bytes:file.size,uploaded_by:p.id});if(error){console.error("Attachment metadata failed:",error.message);redirect(`/assets/${assetId}?error=invalid-attachment`);}revalidatePath(`/assets/${assetId}`);redirect(`/assets/${assetId}?uploaded=1`);}
export async function markAllNotificationsReadAction(){
 const p=await requireTenantProfile();if(isDemoMode())redirect("/notifications?demoMutation=1");
 const s=await createClient();const {error}=await s.from("notifications").update({read_at:new Date().toISOString()}).eq("organization_id",p.organization_id!).eq("profile_id",p.id).is("read_at",null);
 if(error)throw error;
 revalidatePath("/notifications");revalidatePath("/","layout");redirect("/notifications?readAll=1");
}
export async function markNotificationReadAction(formData:FormData){const p=await requireTenantProfile();if(isDemoMode())redirect("/notifications?demoMutation=1");const id=z.string().uuid().parse(formData.get("id"));const s=await createClient();await s.from("notifications").update({read_at:new Date().toISOString()}).eq("id",id).eq("profile_id",p.id);revalidatePath("/notifications");revalidatePath("/","layout");redirect("/notifications?readOne=1");}

// v3.3 — Internal IT operations. All writes go through server actions + RLS/RPC.
export async function createCategoryAction(formData:FormData){
  const p=await requireManager();if(isDemoMode())redirect("/categories?demoMutation=1");
  const d=z.object({name:z.string().trim().min(2).max(80)}).parse(Object.fromEntries(formData));
  const s=await createClient();const {error}=await s.from("asset_categories")
    .insert({organization_id:p.organization_id,name:d.name});
  if(error){if(error.code==="23505")redirect("/categories?error=duplicate");throw error;}revalidatePath("/categories");revalidatePath("/assets/new");redirect("/categories?created=1");
}
export async function createStocktakeAction(formData:FormData){
  const p=await requireManager();if(isDemoMode())redirect("/stock-opname?demoMutation=1");
  const d=z.object({title:z.string().trim().min(3).max(120),location_id:z.string().uuid().or(z.literal("")),notes:z.string().max(1000).optional()}).parse(Object.fromEntries(formData));
  const s=await createClient();const {data,error}=await s.from("stocktake_sessions").insert({organization_id:p.organization_id,title:d.title,location_id:d.location_id||null,notes:d.notes||null,created_by:p.id}).select("id").single();
  if(error){console.error("Create stocktake failed:",error.message);redirect("/stock-opname?error=1");}revalidatePath("/stock-opname");redirect(`/stock-opname/${data.id}?sessionCreated=1`);
}
export async function recordStocktakeCheckAction(formData:FormData){
  await requireManager();const sessionId=String(formData.get("session_id")??"");
  if(isDemoMode())redirect(`/stock-opname/${sessionId}?demoMutation=1`);
  const d=z.object({session_id:z.string().uuid(),asset_tag:z.string().trim().min(2).max(40),condition:z.enum(["new","good","fair","poor","repair"]),location_id:z.string().uuid().or(z.literal("")),notes:z.string().max(1000).optional()}).parse(Object.fromEntries(formData));
  const s=await createClient();const {data,error}=await s.rpc("record_stocktake_check",{p_session_id:d.session_id,p_asset_tag:d.asset_tag,p_condition:d.condition,p_location_id:d.location_id||null,p_notes:d.notes||null});
  if(error){console.error("Record stocktake check failed:",error.message);redirect(`/stock-opname/${sessionId}?error=tag-not-found`);}revalidatePath(`/stock-opname/${sessionId}`);redirect(`/stock-opname/${sessionId}?verified=${data}`);
}
export async function completeStocktakeAction(formData:FormData){
  await requireManager();const id=z.string().uuid().parse(formData.get("session_id"));
  if(isDemoMode())redirect(`/stock-opname/${id}?demoMutation=1`);
  const s=await createClient();const {error}=await s.rpc("complete_stocktake",{p_session_id:id});
  if(error){console.error("Complete stocktake failed:",error.message);redirect(`/stock-opname/${id}?error=1`);}revalidatePath("/stock-opname");redirect(`/stock-opname/${id}?completed=1`);
}
export async function transferAssetAction(formData:FormData){
  await requireManager();const raw=String(formData.get("asset_id")??"");
  if(isDemoMode())redirect(`/assets/${raw}?demoMutation=1`);
  const d=z.object({asset_id:z.string().uuid(),employee_id:z.string().uuid(),condition_out:z.enum(["new","good","fair","poor","repair"]),notes:z.string().max(1000).optional()}).parse(Object.fromEntries(formData));
  const s=await createClient();const {error}=await s.rpc("transfer_asset",{p_asset_id:d.asset_id,p_employee_id:d.employee_id,p_condition_out:d.condition_out,p_notes:d.notes||null});
  if(error){console.error("Transfer asset failed:",error.message);redirect(`/assets/${d.asset_id}?error=action-failed`);}revalidatePath("/assignments");revalidatePath("/assets");revalidatePath(`/assets/${d.asset_id}`);redirect(`/assets/${d.asset_id}?transferred=1`);
}
export async function startOffboardingAction(formData:FormData){
  const p=await requireManager();if(isDemoMode())redirect("/offboarding?demoMutation=1");
  const d=z.object({employee_id:z.string().uuid(),notes:z.string().max(1000).optional()}).parse(Object.fromEntries(formData));
  const s=await createClient();const {data:emp,error:empError}=await s.from("employees").select("id").eq("id",d.employee_id).eq("organization_id",p.organization_id!).eq("active",true).maybeSingle();
  if(empError||!emp)redirect("/offboarding?error=invalid-employee");
  const {error}=await s.from("employee_offboarding")
    .insert({organization_id:p.organization_id,employee_id:d.employee_id,notes:d.notes||null,created_by:p.id});
  if(error){console.error("Start offboarding failed:",error.message);redirect("/offboarding?error=1");}revalidatePath("/offboarding");redirect("/offboarding?created=1");
}
export async function completeOffboardingAction(formData:FormData){
  await requireSuperAdmin();if(isDemoMode())redirect("/offboarding?demoMutation=1");
  const id=z.string().uuid().parse(formData.get("case_id"));
  const s=await createClient();const {error}=await s.rpc("complete_employee_offboarding",{p_case_id:id});
  if(error){console.error("Complete offboarding failed:",error.message);redirect("/offboarding?error=has-assets");}revalidatePath("/employees");revalidatePath("/offboarding");redirect("/offboarding?completed=1");
}
export async function submitIssueReportAction(formData:FormData){
  const p=await requireTenantProfile();if(isDemoMode())redirect("/issues?demoMutation=1");
  if(!p.employee_id)redirect("/issues?error=no-employee-link");
  const d=z.object({asset_id:z.string().uuid(),title:z.string().trim().min(3).max(140),description:z.string().trim().min(10).max(2000),priority:z.enum(["low","medium","high","critical"])}).parse(Object.fromEntries(formData));
  const s=await createClient();const {data:asset,error:assetErr}=await s.from("assets").select("id").eq("id",d.asset_id).eq("assigned_to",p.employee_id).eq("status","assigned").maybeSingle();
  if(assetErr||!asset)redirect("/issues?error=not-assigned");
  const {error}=await s.from("asset_issue_reports").insert({organization_id:p.organization_id,employee_id:p.employee_id,asset_id:d.asset_id,reporter_id:p.id,title:d.title,description:d.description,priority:d.priority});
  if(error){console.error("Submit issue failed:",error.message);redirect("/issues?error=1");}revalidatePath("/issues");redirect("/issues?created=1");
}
export async function updateIssueReportAction(formData:FormData){
  const p=await requireManager();if(isDemoMode())redirect("/issues?demoMutation=1");
  const d=z.object({issue_id:z.string().uuid(),status:z.enum(["open","acknowledged","resolved"])}).parse(Object.fromEntries(formData));
  const s=await createClient();const {error}=await s.rpc("update_internal_issue_status",{p_issue_id:d.issue_id,p_status:d.status});
  if(error){console.error("Update issue failed:",error.message);redirect("/issues?error=1");}
  revalidatePath("/issues");redirect("/issues?updated=1");
}
