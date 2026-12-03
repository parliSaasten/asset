import Link from "next/link";
import { Building2, Database, Hash, ShieldCheck, Users } from "lucide-react";
import { updateOrganizationAction } from "@/app/actions";
import { getOrganization } from "@/lib/data";
import { requireSuperAdmin } from "@/lib/auth";

export default async function OrganizationSettings({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  await requireSuperAdmin();
  const params=await searchParams;
  const org=await getOrganization();
  if(!org)return <div className="banner warning">Organisasi tidak ditemukan.</div>;
  return <>
    {params.updated&&<div className="banner success">Pengaturan perusahaan berhasil disimpan.</div>}
    {params.demoMutation&&<div className="banner info">Preview mode: perubahan tidak disimpan.</div>}
    <div className="page-heading"><div><span className="eyebrow">Administration</span><h1>Pengaturan Perusahaan</h1><p>Identitas kantor dan format nomor inventaris aset internal.</p></div></div>
    <div className="settings-tabs"><Link className="active" href="/settings/organization"><Building2/>Organisasi</Link><Link href="/settings/users"><Users/>Pengguna</Link><Link href="/settings/data"><Database/>Data</Link></div>
    <div className="settings-grid"><form action={updateOrganizationAction} className="panel form-panel">
      <div className="section-title"><span>1</span><div><h3>Identitas perusahaan</h3><p>Ditampilkan pada dashboard dan label QR aset kantor.</p></div></div>
      <div className="form-grid"><label>Nama perusahaan<input name="name" defaultValue={org.name} required/></label><label>Workspace slug<input value={org.slug} disabled/></label><label>Warna utama<input name="primary_color" defaultValue={org.primary_color??"#3467f6"} pattern="#[0-9A-Fa-f]{6}" required/></label></div>
      <div className="section-title" style={{marginTop:26}}><span>2</span><div><h3>Aturan penomoran aset</h3><p>Nomor otomatis menggunakan counter tersendiri untuk perusahaan ini.</p></div></div>
      <div className="form-grid">
        <label>Metode penomoran<select name="asset_number_mode" defaultValue={org.asset_number_mode??"hybrid"}>
          <option value="automatic">Otomatis saja</option><option value="manual">Manual saja</option><option value="hybrid">Hybrid (otomatis atau manual)</option>
        </select></label>
        <label>Prefix Asset Tag<input name="asset_prefix" defaultValue={org.asset_prefix} maxLength={8} pattern="[A-Za-z0-9-]{2,8}" required placeholder="IT"/></label>
        <label>Jumlah digit nomor<select name="asset_number_padding" defaultValue={String(org.asset_number_padding??6)}><option value="4">4 digit</option><option value="5">5 digit</option><option value="6">6 digit</option><option value="8">8 digit</option></select></label>
        <label>Nomor berikutnya (prefix baru boleh mulai dari 1)<input name="asset_number_next" type="number" min="1" max="9999999999" defaultValue={org.asset_number_next??1} required/></label>
      </div>
      <div className="form-actions"><button className="button button-primary">Simpan pengaturan</button></div>
    </form>
    <aside className="panel subscription-card"><span>INTERNAL OFFICE SYSTEM</span><h2><ShieldCheck size={25} style={{verticalAlign:"middle",marginRight:8}}/>AssetFlow</h2><p>Digunakan untuk inventaris dan aset karyawan internal.</p>
      <div className="quota-row"><span>Penomoran</span><strong>{org.asset_number_mode??"hybrid"}</strong></div>
      <div className="quota-row"><span>Nomor selanjutnya</span><strong>{org.asset_prefix}-{String(org.asset_number_next??1).padStart(org.asset_number_padding??6,"0")}</strong></div>
      <div className="quota-row"><span>Penggunaan</span><strong>Internal IT</strong></div>
      <small><Hash size={13} style={{verticalAlign:"middle"}}/> Saat ganti prefix, masukkan nomor awal baru sesuai kebijakan IT. Asset Tag lama tidak berubah. Hanya Super Admin dapat mengganti tag aset yang sudah terdaftar.</small>
    </aside></div>
  </>;
}
