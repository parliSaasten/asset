import { UserRound, ShieldCheck } from "lucide-react";
import { requireTenantProfile } from "@/lib/auth";
import { getEmployees } from "@/lib/data";
export default async function MyProfilePage(){
  const profile=await requireTenantProfile();const employees=await getEmployees();
  const employee=employees.find(e=>e.id===profile.employee_id);
  return <><div className="page-heading"><div><span className="eyebrow">EMPLOYEE SELF-SERVICE</span><h1>Profil Saya</h1><p>Informasi identitas dan hubungan akun dengan data karyawan.</p></div></div>
    <div className="panel internal-panel" style={{maxWidth:760}}><h3><UserRound size={18} style={{verticalAlign:"middle",marginRight:8}}/>{profile.full_name}</h3><p>Akun internal perusahaan, hanya dapat diubah oleh Administrator IT.</p>
    <div className="detail-data-grid"><div><span>Nama</span><b>{profile.full_name}</b></div><div><span>Email login</span><b>{profile.email??"—"}</b></div><div><span>Role</span><b>{profile.role==="viewer"?"Karyawan":profile.role==="asset_admin"?"IT Asset Admin":"Super Admin"}</b></div><div><span>Perusahaan</span><b>{profile.organization_name??"—"}</b></div><div><span>Kode karyawan</span><b>{employee?.employee_code??"Belum terhubung"}</b></div><div><span>Departemen</span><b>{employee?.department??profile.department??"—"}</b></div><div><span>Jabatan</span><b>{employee?.title??"—"}</b></div><div><span>Status</span><b>{profile.active?"Aktif":"Nonaktif"}</b></div></div>
    <div className="internal-guide" style={{marginTop:20,marginBottom:0}}><ShieldCheck size={20}/><div><b>Perlindungan akses</b><p>Aset dan permintaan karyawan dibatasi oleh akun serta aturan database Supabase RLS.</p></div></div></div>
  </>;
}
