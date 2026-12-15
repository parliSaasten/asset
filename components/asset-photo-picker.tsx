"use client";
import {useEffect,useState} from "react";
import {Camera,ImagePlus,ShieldCheck,Trash2} from "lucide-react";
import {useActionToast} from "@/components/action-toast";

type Props={existingUrl?:string;existingImage?:boolean;title?:string};
export function AssetPhotoPicker({existingUrl,existingImage=false,title="Foto aset"}:Props){
 const [preview,setPreview]=useState<string|null>(null);
 const [error,setError]=useState("");
 const [revision,setRevision]=useState(0);
 const {notify}=useActionToast();
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 return <div className="asset-photo-picker">
  <div className="asset-photo-preview">{preview?<img src={preview} alt="Pratinjau foto baru"/>:existingImage&&existingUrl?<img src={existingUrl} alt="Foto aset saat ini"/>:<div className="asset-photo-placeholder"><Camera size={32}/><strong>Belum ada foto</strong><span>Tambahkan foto perangkat agar mudah diidentifikasi.</span></div>}</div>
  <div className="asset-photo-controls"><span className="eyebrow">ASSET PHOTO</span><h3>{title}</h3><p>Unggah foto perangkat dari komputer atau kamera HP. Tampilan foto akan muncul di Asset Detail dan daftar aset.</p>
   <label className="asset-photo-upload"><ImagePlus size={17}/>{preview?"Ganti pilihan foto":existingImage?"Ganti foto aset":"Pilih foto aset"}
    <input key={revision} name="asset_photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const file=e.currentTarget.files?.[0];setError("");if(preview){URL.revokeObjectURL(preview);setPreview(null);}if(!file)return;if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>4_000_000){const msg="Gunakan JPG, PNG atau WebP maksimal 4 MB.";setError(msg);notify({type:"error",title:"Format Foto Tidak Valid",message:msg});e.currentTarget.value="";return;}setPreview(URL.createObjectURL(file));notify({type:"info",title:"Foto Dipilih",message:"Pratinjau foto aset siap disimpan saat formulir dikirim."});}}/>
   </label>
   {preview&&<button type="button" className="asset-photo-clear" onClick={()=>{URL.revokeObjectURL(preview);setPreview(null);setRevision(x=>x+1);notify({type:"info",title:"Pilihan Dibatalkan",message:"Foto baru telah dibatalkan."});}}><Trash2 size={14}/> Batalkan foto baru</button>}
   <div className="asset-photo-note"><ShieldCheck size={15}/><span>JPG / PNG / WebP · Maks. 4 MB · Private Supabase Storage</span></div>
   {error&&<p role="alert" className="asset-photo-validation">{error}</p>}
  </div>
 </div>;
}
