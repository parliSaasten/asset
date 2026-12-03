import Link from "next/link";
import { Laptop, ClipboardList, FileWarning, UserRound } from "lucide-react";
import { requireTenantProfile } from "@/lib/auth";
import { getAssets, getRequests } from "@/lib/data";
import { getIssueReports } from "@/lib/internal-operations";
import { formatDate } from "@/lib/utils";
export default async function MyDashboardPage(){
  const profile=await requireTenantProfile();const [assets,requests,issues]=await Promise.all([getAssets(),getRequests(),getIssueReports()]);
  const mine=profile.employee_id?assets.filter(a=>a.assigned_to===profile.employee_id):[];
  return <><div className="page-heading premium-heading"><div><span className="eyebrow">EMPLOYEE SELF-SERVICE</span><h1>Halo, {profile.full_name.split(" ")[0]} 👋</h1><p>Ringkasan aset perusahaan yang kamu pegang dan kebutuhan bantuan IT.</p></div></div>
    {!profile.employee_id&&<div className="banner warning">Akun belum terhubung dengan data karyawan. Hubungi IT Admin melalui menu Pengaturan Pengguna.</div>}
    <div className="internal-grid"><div className="panel internal-stat"><span>Aset saya</span><strong>{mine.length}</strong><small>Perangkat yang ditugaskan</small></div><div className="panel internal-stat"><span>Permintaan saya</span><strong>{requests.length}</strong><small>{requests.filter(r=>r.status==="submitted").length} menunggu review</small></div><div className="panel internal-stat"><span>Laporan kerusakan</span><strong>{issues.length}</strong><small>{issues.filter(i=>i.status!=="resolved").length} dalam penanganan</small></div></div>
    <div className="internal-layout"><section className="panel internal-panel"><h3>Aset yang saya gunakan</h3><p>Pastikan kondisi dan nomor inventaris perangkat sudah sesuai.</p><div className="internal-list">{mine.map(a=><div key={a.id} className="internal-list-row"><span><b>{a.name}</b><small>{a.asset_tag} · {a.category_name??"Aset"} · {a.condition}</small></span><span className="internal-pill success">Dipinjam</span></div>)}{!mine.length&&<div className="internal-empty">Belum ada aset yang ditugaskan ke akun ini.</div>}</div><Link href="/my-assets" className="button button-secondary" style={{marginTop:16}}><Laptop size={15}/> Lihat Aset Saya</Link></section>
    <aside className="panel internal-panel"><h3>Menu cepat</h3><p>Kebutuhan perangkat dan pelaporan masalah bisa dilakukan melalui self-service.</p><div className="internal-list"><Link href="/requests" className="internal-list-row"><span><b><ClipboardList size={14}/> Permintaan Aset</b><small>Ajukan kebutuhan perangkat</small></span></Link><Link href="/issues" className="internal-list-row"><span><b><FileWarning size={14}/> Laporkan Kerusakan</b><small>Hubungi IT untuk masalah aset</small></span></Link><Link href="/my-profile" className="internal-list-row"><span><b><UserRound size={14}/> Profil Saya</b><small>Lihat koneksi data employee</small></span></Link></div><p style={{marginTop:12}}>Terakhir masuk: {formatDate(new Date().toISOString())}</p></aside></div>
  </>;
}
