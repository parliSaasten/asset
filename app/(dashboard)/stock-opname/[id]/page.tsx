import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ScanLine, ShieldAlert } from "lucide-react";
import { completeStocktakeAction, recordStocktakeCheckAction } from "@/app/actions";
import { getStocktakeChecks, getStocktakeSessions } from "@/lib/internal-operations";
import { getAssets, getLocations } from "@/lib/data";
import { requireManager } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export default async function StocktakeSessionPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>}){
  await requireManager();const {id}=await params;const query=await searchParams;
  const [sessions,checks,assets,locations]=await Promise.all([getStocktakeSessions(),getStocktakeChecks(id),getAssets(),getLocations()]);
  const session=sessions.find(s=>s.id===id);if(!session)notFound();
  const matchingAssets=session.location_id?assets.filter(a=>a.location_id===session.location_id):assets;
  const verified=new Set(checks.map(c=>c.asset_id));const attention=checks.filter(c=>c.outcome==="attention").length;
  return <>
    <div className="page-heading premium-heading"><div><Link className="back-link" href="/stock-opname"><ArrowLeft size={15}/> Stock Opname</Link><span className="eyebrow">PHYSICAL VERIFICATION</span><h1>{session.title}</h1><p>{session.location_name??"Seluruh lokasi"} · Mulai {formatDate(session.created_at)}</p></div><span className={`internal-pill ${session.status==="open"?"warning":"success"}`}>{session.status==="open"?"Sedang berjalan":"Selesai"}</span></div>
    {query.verified&&<div className="banner success">Pemeriksaan disimpan: {query.verified==="matched"?"sesuai master aset":"ada selisih untuk ditindaklanjuti"}.</div>}
    {query.demoMutation&&<div className="banner info">Mode preview tidak menyimpan hasil pemeriksaan.</div>}
    <div className="internal-grid"><div className="panel internal-stat"><span>Target aset</span><strong>{matchingAssets.length}</strong><small>Dalam cakupan lokasi saat sesi dibuka</small></div><div className="panel internal-stat"><span>Sudah dicek</span><strong>{verified.size}</strong><small>Pemeriksaan tercatat</small></div><div className="panel internal-stat"><span>Temuan selisih</span><strong>{attention}</strong><small>Butuh klarifikasi IT</small></div></div>
    <div className="internal-layout"><section className="panel internal-panel"><h3>Hasil pemeriksaan</h3><p>Satu aset dapat diperiksa ulang pada sesi yang sama; pencatatan terakhir akan memperbarui hasil verifikasi.</p><div className="internal-list">{checks.map(c=><div key={c.id} className="internal-list-row"><span><b>{c.asset_tag} · {c.asset_name}</b><small>{formatDate(c.checked_at)} · Kondisi: {c.observed_condition} {c.notes?`· ${c.notes}`:""}</small></span><span className={`internal-pill ${c.outcome==="matched"?"success":"warning"}`}>{c.outcome==="matched"?"Sesuai":"Selisih"}</span></div>)}{!checks.length&&<div className="internal-empty">Belum ada aset yang diperiksa.</div>}</div>
    {session.status==="open"&&<form action={completeStocktakeAction} style={{marginTop:22}}><input type="hidden" name="session_id" value={session.id}/><button className="button button-secondary"><CheckCircle2 size={16}/> Selesaikan sesi pemeriksaan</button><p style={{fontSize:11,color:"var(--muted)"}}>Aset yang belum dicek tidak otomatis mengubah status menjadi hilang.</p></form>}</section>
    <aside className="panel internal-panel"><h3><ScanLine size={17} style={{verticalAlign:"middle",marginRight:8}}/>Verifikasi aset</h3><p>Masukkan Asset Tag secara manual atau gunakan scanner QR/barcode yang mengisi field teks. Kamera HP dapat membuka QR ke halaman aset.</p>
    {session.status==="open"?<form action={recordStocktakeCheckAction} className="compact-form"><input name="session_id" type="hidden" value={session.id}/>
      <label>Asset Tag<input name="asset_tag" required autoFocus placeholder="IT-LPT-001" list="stocktake-asset-tags" autoComplete="off"/></label><datalist id="stocktake-asset-tags">{matchingAssets.map(a=><option key={a.id} value={a.asset_tag}>{a.name}</option>)}</datalist>
      <label>Kondisi fisik<select name="condition" defaultValue="good"><option value="new">Baru</option><option value="good">Baik</option><option value="fair">Cukup</option><option value="poor">Buruk</option><option value="repair">Perlu perbaikan</option></select></label>
      <label>Lokasi terlihat<select name="location_id"><option value="">Tidak diverifikasi</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
      <label>Catatan temuan<textarea name="notes" rows={3} placeholder="Kondisi, lokasi, atau catatan selisih..."/></label>
      <button className="button button-primary"><CheckCircle2 size={16}/> Simpan pemeriksaan</button></form>:<div className="internal-guide"><CheckCircle2 size={21}/><div><b>Sesi sudah ditutup</b><p>Hasil bersifat read-only. Buat sesi baru untuk pemeriksaan selanjutnya.</p></div></div>}
    <div className="internal-guide" style={{marginTop:15}}><ShieldAlert size={19}/><div><b>Hasil bukan pemutakhiran otomatis</b><p>Temuan selisih perlu dikonfirmasi sebelum mengubah master asset atau status hilang.</p></div></div>
    </aside></div>
  </>;
}
