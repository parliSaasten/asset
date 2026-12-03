import Link from "next/link";
import { ClipboardList, Laptop, ShieldCheck } from "lucide-react";
import { requireTenantProfile } from "@/lib/auth";
import { getAssets } from "@/lib/data";
import { StatusPill } from "@/components/status-pill";

export default async function MyAssetsPage(){
  const profile=await requireTenantProfile();
  const assets=profile.employee_id ? (await getAssets()).filter(a=>a.assigned_to===profile.employee_id) : [];
  return <>
    <div className="page-heading premium-heading"><div><span className="eyebrow">Employee self-service</span><h1>Aset Saya</h1><p>Perangkat kantor yang tercatat sedang dipinjamkan kepada kamu.</p></div><Link href="/requests" className="button button-primary"><ClipboardList size={16}/> Buat permintaan aset</Link></div>
    {!profile.employee_id && <div className="banner warning">Akun belum terhubung ke Employee Master. Hubungi Admin IT agar aset kamu bisa ditampilkan.</div>}
    <div className="employee-assets-grid">{assets.map(asset=><article className="panel employee-asset-card" key={asset.id}>
      <div className="asset-icon premium"><Laptop size={19}/></div><div><strong>{asset.name}</strong><span className="mono">{asset.asset_tag}</span></div>
      <StatusPill status={asset.status}/>
      <div className="employee-asset-data"><div><span>Kategori</span><b>{asset.category_name??"—"}</b></div><div><span>Serial number</span><b>{asset.serial_number??"—"}</b></div><div><span>Kondisi</span><b>{asset.condition}</b></div><div><span>Lokasi</span><b>{asset.location_name??"—"}</b></div></div>
    </article>)}</div>
    {!assets.length && <div className="panel employee-empty"><ShieldCheck size={27}/><h3>Belum ada aset yang ditugaskan</h3><p>Jika kamu sudah menerima perangkat, hubungi IT Admin untuk menghubungkannya ke akun employee kamu.</p></div>}
  </>;
}
