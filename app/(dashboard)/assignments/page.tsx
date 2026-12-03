import Link from "next/link";
import {ClipboardCheck,FileText,ArrowLeftRight,RotateCcw,UserRoundPlus} from "lucide-react";
import {getAssignments,getAssets,getEmployees} from "@/lib/data";
import {assignAssetAction,returnAssetAction,transferAssetAction} from "@/app/actions";
import {requireManager} from "@/lib/auth";
import {formatDate,titleCase} from "@/lib/utils";
export default async function AssignmentsPage(){
 await requireManager();
 const [assignments,assets,employees]=await Promise.all([getAssignments(),getAssets(),getEmployees()]);
 const available=assets.filter(a=>a.status==="available");
 const active=assignments.filter(a=>!a.returned_at);
 const staff=employees.filter(e=>e.active);
 const conditions=["new","good","fair","poor","repair"];
 return <>
  <div className="page-heading"><div><span className="eyebrow">OPERASIONAL / CUSTODY</span><h1>Serah Terima Aset</h1><p>Kelola penugasan, pengembalian, transfer karyawan, dan cetak BAST dari satu tempat.</p></div></div>
  <section className="uat-assignment-stats"><div className="panel"><span>Aset tersedia</span><strong>{available.length}</strong></div><div className="panel"><span>Serah terima aktif</span><strong>{active.length}</strong></div><div className="panel"><span>Riwayat serah terima</span><strong>{assignments.length}</strong></div></section>
  <div className="panel uat-assignment-create"><div className="panel-head padded"><div><h3><UserRoundPlus size={18}/> Serahkan aset kepada karyawan</h3><p>Pilih aset berstatus Available, kemudian pilih karyawan penerima.</p></div></div>
   <form action={assignAssetAction} className="uat-assignment-form"><label>Aset tersedia<select name="asset_id" required defaultValue=""><option value="">Pilih aset</option>{available.map(a=><option key={a.id} value={a.id}>{a.asset_tag} — {a.name}</option>)}</select></label><label>Penerima<select name="employee_id" required defaultValue=""><option value="">Pilih karyawan</option>{staff.map(e=><option key={e.id} value={e.id}>{e.full_name} ({e.employee_code})</option>)}</select></label><label>Kondisi saat diserahkan<select name="condition_out" defaultValue="good">{conditions.map(c=><option key={c} value={c}>{titleCase(c)}</option>)}</select></label><label>Catatan<input name="notes" placeholder="Contoh: Laptop onboarding karyawan baru"/></label><button className="button button-primary" disabled={!available.length||!staff.length}><UserRoundPlus size={16}/> Assign aset</button></form>
   {!available.length&&<div className="banner info">Belum ada aset Available. Tambahkan aset kantor atau proses return terlebih dahulu.</div>}
  </div>
  <section className="panel uat-active-assignments"><div className="panel-head padded"><div><h3>Serah terima aktif</h3><p>Lakukan Return atau Transfer pada aset yang masih dipakai karyawan.</p></div></div>
   <div className="uat-assignment-list">{active.map(r=><article key={r.id} className="uat-assignment-card"><div><strong>{r.asset_name}</strong><span className="mono">{r.asset_tag}</span><p>Penerima: {r.employee_name} · {formatDate(r.assigned_at)}</p><Link href={`/assignments/${r.id}/bast`} className="button button-secondary"><FileText size={14}/> Cetak BAST</Link></div>
    <div className="uat-assignment-actions"><details><summary><RotateCcw size={15}/> Return</summary><form action={returnAssetAction} className="compact-form"><input type="hidden" name="asset_id" value={r.asset_id}/><label>Kondisi saat kembali<select name="condition" defaultValue="good">{conditions.map(c=><option key={c} value={c}>{titleCase(c)}</option>)}</select></label><label>Catatan<input name="notes" placeholder="Kondisi fisik, kelengkapan"/></label><button className="button button-primary">Proses pengembalian</button></form></details>
     <details><summary><ArrowLeftRight size={15}/> Transfer</summary><form action={transferAssetAction} className="compact-form"><input type="hidden" name="asset_id" value={r.asset_id}/><label>Penerima baru<select name="employee_id" defaultValue="" required><option value="">Pilih karyawan lain</option>{staff.filter(e=>e.id!==r.employee_id).map(e=><option key={e.id} value={e.id}>{e.full_name} — {e.employee_code}</option>)}</select></label><label>Kondisi<select name="condition_out" defaultValue="good">{conditions.map(c=><option value={c} key={c}>{titleCase(c)}</option>)}</select></label><label>Catatan<input name="notes" placeholder="Alasan transfer"/></label><button className="button button-primary">Transfer aset</button></form></details></div>
   </article>)}{!active.length&&<div className="internal-empty"><ClipboardCheck size={24}/><p>Belum ada aset yang sedang ditugaskan.</p></div>}</div>
  </section>
  <section className="panel table-panel"><div className="panel-head padded"><div><h3>Riwayat serah terima</h3><p>Semua catatan penyerahan dan pengembalian terdokumentasi.</p></div></div><div className="table-scroll"><table><thead><tr><th>Aset</th><th>Karyawan</th><th>Kondisi keluar</th><th>Tanggal Assign</th><th>Tanggal Return</th><th>Kondisi kembali</th><th>BAST</th></tr></thead><tbody>{assignments.map(r=><tr key={r.id}><td><b>{r.asset_name}</b><div className="mono">{r.asset_tag}</div></td><td>{r.employee_name??"—"}</td><td>{titleCase(r.condition_out)}</td><td>{formatDate(r.assigned_at)}</td><td>{formatDate(r.returned_at)}</td><td>{r.condition_in?titleCase(r.condition_in):"Active"}</td><td><Link className="button button-secondary" href={`/assignments/${r.id}/bast`}><FileText size={14}/> Cetak BAST</Link></td></tr>)}</tbody></table></div></section>
 </>;
}
