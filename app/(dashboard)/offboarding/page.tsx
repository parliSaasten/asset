import Link from "next/link";
import { CheckCircle2, UserRoundX, ArrowRight } from "lucide-react";
import { startOffboardingAction, completeOffboardingAction } from "@/app/actions";
import { getOffboardingCases } from "@/lib/internal-operations";
import { getEmployees, getAssets } from "@/lib/data";
import { requireManager, requireTenantProfile } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export default async function OffboardingPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  await requireManager();const params=await searchParams;
  const [cases,employees,assets,profile]=await Promise.all([getOffboardingCases(),getEmployees(),getAssets(),requireTenantProfile()]);
  const existingIds=new Set(cases.filter(c=>c.status==="open").map(c=>c.employee_id));
  const open=cases.filter(c=>c.status==="open").length;
  return <>
    <div className="page-heading premium-heading"><div><span className="eyebrow">EMPLOYEE EXIT CONTROL</span><h1>Offboarding Karyawan</h1><p>Pastikan seluruh aset perusahaan dikembalikan atau dialihkan sebelum exit karyawan selesai.</p></div></div>
    {params.created&&<div className="banner success">Checklist offboarding berhasil dibuat.</div>}{params.completed&&<div className="banner success">Offboarding selesai. Akun employee yang terhubung telah dinonaktifkan.</div>}{params.demoMutation&&<div className="banner info">Mode preview: perubahan tidak disimpan.</div>}
    <div className="internal-grid"><div className="panel internal-stat"><span>Kasus offboarding</span><strong>{cases.length}</strong><small>Total kasus tercatat</small></div><div className="panel internal-stat"><span>Masih berlangsung</span><strong>{open}</strong><small>Perlu pemeriksaan pengembalian</small></div><div className="panel internal-stat"><span>Sudah selesai</span><strong>{cases.length-open}</strong><small>Seluruh aset telah diselesaikan</small></div></div>
    <div className="internal-layout"><section className="panel internal-panel"><h3>Checklist offboarding</h3><p>Kasus tidak dapat diselesaikan selama karyawan masih memegang aset berstatus Assigned.</p><div className="internal-list">{cases.map(c=>{
      const held=assets.filter(a=>a.assigned_to===c.employee_id && a.status==="assigned");
      return <article className="internal-list-row" key={c.id} style={{display:"block"}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center"}}><div><b>{c.employee_name}</b><small>{c.employee_code} · {formatDate(c.created_at)}</small></div><span className={`internal-pill ${c.status==="completed"?"success":"warning"}`}>{c.status==="completed"?"Selesai":"Proses"}</span></div>
        {c.notes&&<p style={{fontSize:11,color:"var(--muted)"}}>{c.notes}</p>}
        {held.length>0&&<div style={{marginTop:12}}><b style={{fontSize:11}}>Aset harus dikembalikan ({held.length})</b><div className="internal-list" style={{marginTop:8}}>{held.map(a=><Link className="internal-list-row" key={a.id} href={`/assets/${a.id}`}><span><b>{a.name}</b><small>{a.asset_tag}</small></span><ArrowRight size={15}/></Link>)}</div></div>}
        {c.status==="open"&&profile.role==="super_admin"&&<form action={completeOffboardingAction} style={{marginTop:14}}><input type="hidden" name="case_id" value={c.id}/><button disabled={held.length>0} className="button button-secondary"><CheckCircle2 size={15}/> Selesaikan offboarding</button>{held.length>0&&<small style={{display:"block",marginTop:7,color:"var(--muted)"}}>Kembalikan atau transfer seluruh aset dahulu.</small>}</form>}
        {c.status==="open"&&profile.role!=="super_admin"&&<small style={{display:"block",marginTop:10,color:"var(--muted)"}}>Finalisasi dan penonaktifan akun harus dilakukan oleh Super Admin.</small>}
      </article>;
    })}{!cases.length&&<div className="internal-empty"><UserRoundX size={27}/><p>Belum ada kasus offboarding.</p></div>}</div></section>
    <aside className="panel internal-panel"><h3><UserRoundX size={17} style={{verticalAlign:"middle",marginRight:8}}/>Mulai offboarding</h3><p>Pilih karyawan yang akan keluar. Sistem menampilkan aset yang masih tercatat pada karyawan tersebut.</p><form action={startOffboardingAction} className="compact-form"><label>Karyawan<select name="employee_id" required defaultValue=""><option value="" disabled>Pilih karyawan</option>{employees.filter(e=>e.active&&!existingIds.has(e.id)).map(e=><option key={e.id} value={e.id}>{e.full_name} — {e.employee_code}</option>)}</select></label><label>Catatan proses<textarea name="notes" rows={3} placeholder="Tanggal efektif resign, PIC, dll."/></label><button className="button button-primary">Buat checklist</button></form>
    <div className="internal-guide" style={{marginTop:17}}><UserRoundX size={20}/><div><b>Kontrol akses</b><p>Saat selesai, akun login yang ditautkan ke karyawan otomatis menjadi nonaktif.</p></div></div></aside></div>
  </>;
}
