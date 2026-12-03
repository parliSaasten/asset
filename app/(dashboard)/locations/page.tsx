import {MapPin,Pencil,Plus,Trash2} from "lucide-react";
import {createLocationAction,updateLocationAction,deleteLocationAction} from "@/app/actions";
import {getLocations,getAssets} from "@/lib/data";
import {requireManager} from "@/lib/auth";
import {ConfirmSubmit} from "@/components/confirm-submit";
export default async function LocationsPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requireManager();const params=await searchParams;const [rows,assets]=await Promise.all([getLocations(),getAssets()]);
 return <>
  {params.created&&<div className="banner success" role="status">Lokasi berhasil ditambahkan.</div>}{params.updated&&<div className="banner success" role="status">Lokasi berhasil diperbarui.</div>}{params.deleted&&<div className="banner success" role="status">Lokasi tidak terpakai berhasil dihapus.</div>}{params.demoMutation&&<div className="banner info">Preview: tidak ada data yang disimpan.</div>}
  {params.error&&<div className="banner warning" role="alert">{params.error==="duplicate"?"Kode atau nama lokasi sudah digunakan.":params.error==="in-use"?"Lokasi tidak bisa dihapus: masih digunakan oleh aset, stok, atau stock opname. Pindahkan referensinya terlebih dahulu.":"Lokasi tidak ditemukan."}</div>}
  <div className="page-heading"><div><span className="eyebrow">Master data</span><h1>Lokasi Aset</h1><p>Kelola lokasi kantor, gudang, dan penyimpanan perangkat.</p></div></div>
  <div className="split-layout"><div className="location-grid">{rows.map(l=><article className="panel location-card" key={l.id}><div className="stat-icon blue"><MapPin size={18}/></div><div className="uat-master-item"><span className="mono">{l.code??"LOC"}</span><h3>{l.name}</h3><p>{assets.filter(a=>a.location_id===l.id).length} aset berada di lokasi ini</p>
   <details className="uat-master-edit"><summary><Pencil size={14}/> Edit lokasi</summary><form action={updateLocationAction} className="compact-form"><input type="hidden" name="id" value={l.id}/><label>Kode<input name="code" defaultValue={l.code??""} required minLength={2} maxLength={10}/></label><label>Nama<input name="name" defaultValue={l.name} required minLength={2}/></label><button className="button button-primary">Simpan perubahan</button></form></details>
   <form action={deleteLocationAction}><input type="hidden" name="id" value={l.id}/><ConfirmSubmit className="button button-secondary danger-outline" message={`Hapus lokasi ${l.name}? Operasi akan ditolak jika masih ada aset/stocktake yang menggunakannya.`}><Trash2 size={14}/> Hapus</ConfirmSubmit></form>
  </div></article>)}{!rows.length&&<div className="panel internal-empty">Belum ada lokasi terdaftar.</div>}</div>
  <aside className="panel form-panel side-form"><div className="section-title"><span>+</span><div><h3>Tambah lokasi</h3><p>Tambahkan kantor atau gudang baru</p></div></div><form action={createLocationAction} className="compact-form"><label>Kode<input name="code" required minLength={2} maxLength={10} placeholder="JKT"/></label><label>Nama<input name="name" required minLength={2} placeholder="Jakarta Office"/></label><button className="button button-primary"><Plus size={16}/> Simpan lokasi</button></form></aside></div>
 </>;
}
