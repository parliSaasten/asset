"use client";
import {useEffect,useId,useState} from "react";
import {Camera,ImagePlus,Trash2,ShieldCheck} from "lucide-react";

type Props={employeeId?:string;hasPhoto?:boolean};
const accept=["image/jpeg","image/png","image/webp"];

export function EmployeePhotoPicker({employeeId,hasPhoto=false}:Props){
  const [preview,setPreview]=useState<string|null>(null);
  const [error,setError]=useState("");
  const [removePhoto,setRemovePhoto]=useState(false);
  const [revision,setRevision]=useState(0);
  const id=useId();
  useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
  const photoUrl=employeeId&&hasPhoto?`/api/employees/${employeeId}/photo`:null;
  const shown=preview??(!removePhoto?photoUrl:null);
  function cancelSelection(){setPreview(null);setRevision(v=>v+1);setError("");}
  return <div className="employee-photo-picker">
    <div className="employee-photo-thumbnail">
      {shown?<img src={shown} alt="Pratinjau foto profil karyawan"/>:
        <div className="employee-photo-placeholder"><Camera size={28}/><span>Belum ada foto</span></div>}
    </div>
    <div className="employee-photo-info">
      <strong>Foto profil karyawan</strong>
      <p>Untuk identifikasi karyawan di direktori dan serah terima aset. Opsional.</p>
      <div className="employee-photo-buttons">
        <label htmlFor={id} className="button button-secondary employee-photo-upload"><ImagePlus size={15}/>{shown?"Ganti foto":"Pilih foto"}</label>
        <input key={revision} id={id} type="file" name="employee_photo" accept={accept.join(",")} className="employee-photo-file" aria-label="Upload foto karyawan"
          onChange={e=>{
            const file=e.currentTarget.files?.[0];setError("");setRemovePhoto(false);
            if(preview)URL.revokeObjectURL(preview);setPreview(null);
            if(!file)return;
            if(!accept.includes(file.type)||file.size>4_000_000||file.size===0){
              setError("Gunakan foto JPG, PNG, atau WebP maksimal 4 MB.");e.currentTarget.value="";return;
            }
            setRemovePhoto(false);setPreview(URL.createObjectURL(file));
          }}/>
        {preview&&<button type="button" className="button button-secondary" onClick={cancelSelection}><Trash2 size={14}/>Batal pilih</button>}
        {hasPhoto&&!preview&&!removePhoto&&<button type="button" className="employee-photo-remove" onClick={()=>setRemovePhoto(true)}><Trash2 size={14}/>Hapus foto</button>}
        {removePhoto&&<button type="button" className="employee-photo-remove" onClick={()=>setRemovePhoto(false)}>Urungkan hapus</button>}
      </div>
      <input type="hidden" name="remove_employee_photo" value={removePhoto?"true":"false"}/>
      <small>JPG / PNG / WebP · Maks. 4 MB · Penyimpanan privat</small>
      {error&&<p role="alert" className="employee-photo-error">{error}</p>}
    </div>
  </div>;
}
