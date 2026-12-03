import {getAssets,getEmployees} from "@/lib/data";
import {requireManager} from "@/lib/auth";
import {EmployeeDirectory} from "@/components/employee-directory";

export default async function EmployeesPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requireManager();
 const params=await searchParams;
 const [employees,assets]=await Promise.all([getEmployees(),getAssets()]);
 const rows=employees.map(e=>({...e,asset_count:assets.filter(a=>a.assigned_to===e.id).length}));
 const notices=[
   {show:!!params.created,text:"Karyawan berhasil ditambahkan.",kind:"success"},
   {show:!!params.updated,text:"Data karyawan berhasil diperbarui.",kind:"success"},
   {show:!!params.photoFailed,text:"Data karyawan berhasil disimpan, tetapi foto gagal diunggah. Coba Edit karyawan untuk unggah ulang.",kind:"warning"},
   {show:!!params.archived,text:"Karyawan berhasil diarsipkan. Riwayat aset tetap tersimpan.",kind:"success"},
   {show:!!params.demoMutation,text:"Preview mode: perubahan tidak disimpan.",kind:"info"},
 ];
 const code=String(params.error??"");
 const errors:Record<string,string>={"duplicate-code":"Kode karyawan sudah digunakan.","duplicate-email":"Email sudah terdaftar.","duplicate-edit":"Kode atau email sudah digunakan.","archive-blocked":"Karyawan tidak dapat diarsipkan: masih memegang aset atau memiliki akun aktif.","noselection":"Pilih setidaknya satu karyawan.","too-many":"Maksimal 100 karyawan setiap operasi.","not-found":"Karyawan tidak ditemukan.","invalid-photo":"Foto harus JPG, PNG, atau WebP maksimal 4 MB.","photo-conflict":"Pilih ganti foto atau hapus foto, bukan keduanya."};
 return <>
  {notices.filter(n=>n.show).map((n,i)=><div key={i} className={`banner ${n.kind}`} role="status">{n.text}</div>)}
  {!!errors[code]&&<div className="banner warning" role="alert">{errors[code]}</div>}
  <div className="page-heading premium-heading"><div><span className="eyebrow">MASTER DATA / KARYAWAN</span><h1>Karyawan</h1><p>Kelola informasi karyawan dan penanggung jawab aset kantor dari satu tempat.</p></div></div>
  <EmployeeDirectory employees={rows}/>
 </>;
}
