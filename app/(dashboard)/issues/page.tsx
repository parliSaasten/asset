import Link from "next/link";
import { AlertTriangle, FileWarning, CheckCircle2 } from "lucide-react";
import { submitIssueReportAction,updateIssueReportAction } from "@/app/actions";
import { getIssueReports } from "@/lib/internal-operations";
import { getAssets } from "@/lib/data";
import { requireTenantProfile } from "@/lib/auth";
import { canManage,formatDate,titleCase } from "@/lib/utils";

export default async function IssuesPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const profile=await requireTenantProfile(),params=await searchParams,manage=canManage(profile.role);
  const [reports,assets]=await Promise.all([getIssueReports(),getAssets()]);
  const myAssets=profile.employee_id?assets.filter(a=>a.assigned_to===profile.employee_id&&a.status==="assigned"):[];
  return <>
    <div className="page-heading premium-heading"><div><span className="eyebrow">IT SUPPORT</span><h1>{manage?"Laporan Kerusakan":"Laporkan Kerusakan"}</h1><p>{manage?"Tinjau laporan masalah perangkat dari karyawan dan teruskan ke proses maintenance.":"Laporkan kerusakan atau gangguan pada perangkat kantor yang sedang kamu gunakan."}</p></div></div>
    {params.created&&<div className="banner success">Laporan berhasil dikirim ke tim IT.</div>}{params.updated&&<div className="banner success">Status laporan berhasil diperbarui.</div>}{params.demoMutation&&<div className="banner info">Mode preview: perubahan tidak disimpan.</div>}
    <div className="internal-grid"><div className="panel internal-stat"><span>Semua laporan</span><strong>{reports.length}</strong><small>Dalam cakupan akses kamu</small></div><div className="panel internal-stat"><span>Belum selesai</span><strong>{reports.filter(r=>r.status!=="resolved").length}</strong><small>Perlu penanganan</small></div><div className="panel internal-stat"><span>Sudah terselesaikan</span><strong>{reports.filter(r=>r.status==="resolved").length}</strong><small>Riwayat bantuan IT</small></div></div>
    <div className="internal-layout"><section className="panel internal-panel"><h3>Riwayat laporan</h3><p>IT Admin dapat melakukan acknowledgment dan menandai selesai setelah tindakan nyata dilakukan.</p><div className="internal-list">{reports.map(r=><article className="internal-list-row" key={r.id} style={{display:"block"}}>
      <div style={{display:"flex",justifyContent:"space-between",gap:8}}><span><b>{r.title}</b><small>{r.asset_tag} · {r.asset_name} · {r.employee_name}</small></span><span className={`internal-pill ${r.status==="resolved"?"success":"warning"}`}>{titleCase(r.status)}</span></div>
      <p style={{fontSize:11,color:"var(--muted)",lineHeight:1.7}}>{r.description}</p>
      <small style={{color:"var(--muted)"}}>{formatDate(r.created_at)} · Prioritas {r.priority}</small>
      {manage&&<form action={updateIssueReportAction} className="inline-actions" style={{marginTop:10}}><input type="hidden" name="issue_id" value={r.id}/><select name="status" defaultValue={r.status}><option value="open">Open</option><option value="acknowledged">Dalam penanganan</option><option value="resolved">Selesai</option></select><button className="button button-secondary"><CheckCircle2 size={14}/> Update</button><Link href="/maintenance" className="button button-secondary">Maintenance</Link></form>}
    </article>)}{!reports.length&&<div className="internal-empty"><FileWarning size={27}/><p>Belum ada laporan kerusakan.</p></div>}</div></section>
    <aside className="panel internal-panel">{manage?<><h3><AlertTriangle size={17} style={{verticalAlign:"middle",marginRight:8}}/>Panduan tindak lanjut</h3><p>Lakukan triase, hubungi karyawan, buat Maintenance Ticket jika diperlukan, lalu tandai laporan sebagai selesai setelah tindakan tuntas.</p><ol className="internal-tips"><li>Pastikan masalah dan asset tag benar.</li><li>Hubungi pemegang aset untuk diagnosis.</li><li>Catat pekerjaan perbaikan di menu Maintenance.</li><li>Perbarui status laporan sebagai jejak tindak lanjut.</li></ol></>:<><h3><FileWarning size={17} style={{verticalAlign:"middle",marginRight:8}}/>Buat laporan baru</h3><p>Hanya aset yang sedang ditugaskan kepada akun kamu yang dapat dipilih.</p>{!profile.employee_id&&<div className="banner warning">Akun belum terhubung ke Employee Master. Hubungi IT Admin.</div>}
      <form action={submitIssueReportAction} className="compact-form"><label>Aset<select name="asset_id" required defaultValue=""><option value="" disabled>Pilih aset</option>{myAssets.map(a=><option key={a.id} value={a.id}>{a.asset_tag} — {a.name}</option>)}</select></label><label>Judul masalah<input name="title" minLength={3} maxLength={140} required placeholder="Layar laptop tidak menyala"/></label><label>Prioritas<select name="priority" defaultValue="medium"><option value="low">Rendah</option><option value="medium">Normal</option><option value="high">Tinggi</option><option value="critical">Kritis</option></select></label><label>Kronologi<textarea name="description" rows={5} minLength={10} maxLength={2000} required placeholder="Jelaskan gejala dan sejak kapan terjadi"/></label><button className="button button-primary" disabled={!myAssets.length}><FileWarning size={15}/> Kirim laporan</button></form>
    </>}</aside></div>
  </>;
}
