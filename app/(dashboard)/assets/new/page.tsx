import Link from "next/link";
import { ArrowLeft, CheckCircle2, PackagePlus, Save, ShieldCheck } from "lucide-react";
import { createAssetAction } from "@/app/actions";
import { getCategories, getLocations, getVendors, getOrganization, getEmployees } from "@/lib/data";
import { AssetTagField } from "@/components/asset-tag-field";
import { AssetPhotoPicker } from "@/components/asset-photo-picker";
import { requireManager } from "@/lib/auth";

export default async function NewAssetPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
  await requireManager();
  const query=await searchParams;
  const [categories, locations, vendors, org, employees] = await Promise.all([getCategories(), getLocations(), getVendors(), getOrganization(), getEmployees()]);
  return <>
    {query.error==="invalid-photo"&&<div className="banner warning" role="alert">Foto harus berupa gambar JPG, PNG, atau WebP maksimal 4 MB.</div>}
    {query.error==="duplicate-tag"&&<div className="banner warning" role="alert">Nomor Asset Tag sudah digunakan. Masukkan nomor lain yang unik.</div>}
    {query.error==="assignment"&&<div className="banner warning" role="alert">Pendaftaran dan penugasan aset belum berhasil. Pastikan karyawan aktif dan aset valid, lalu coba kembali.</div>}
    <div className="page-heading premium-heading"><div><Link href="/assets" className="back-link"><ArrowLeft size={16} /> Asset inventory</Link><span className="eyebrow">Asset onboarding</span><h1>Tambah asset baru</h1><p>Daftarkan master data, procurement evidence, dan warranty ke lifecycle management.</p></div></div>
    {/* Validasi file dilakukan kembali pada server action. */}
    <form action={createAssetAction} className="premium-form-layout">
      <div className="premium-form-main">
        <section className="panel form-panel premium-form-panel"><AssetTagField org={org}/></section>
        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>01</span><div><h3>Informasi asset</h3><p>Identitas utama, classification, condition, dan operating location.</p></div></div><div className="form-grid"><label>Nama asset *<input name="name" placeholder="Dell Latitude 7440" required /></label><label>Category<select name="category_id"><option value="">Pilih category</option>{categories.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label><label>Serial number<input name="serial_number" placeholder="DELL1234567" /></label><label>Condition<select name="condition" defaultValue="new"><option value="new">New</option><option value="good">Good</option><option value="fair">Fair</option><option value="poor">Poor</option><option value="repair">Repair</option></select></label><label>Brand<input name="brand" placeholder="Dell" /></label><label>Model<input name="model" placeholder="Latitude 7440" /></label><label className="span-2">Location<select name="location_id"><option value="">Pilih location</option>{locations.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label></div></section>
        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>02</span><div><h3>Procurement & warranty</h3><p>Purchase reference untuk cost traceability, audit, dan warranty monitoring.</p></div></div><div className="form-grid"><label>Purchase date<input name="purchase_date" type="date" /></label><label>Purchase price<input name="purchase_price" type="number" min="0" placeholder="20000000" /></label><label>Vendor<select name="vendor_id"><option value="">Pilih vendor</option>{vendors.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label><label>PO number<input name="po_number" placeholder="PO-2026-00125" /></label><label>Warranty until<input name="warranty_until" type="date" /></label><label className="span-2">Notes<textarea name="notes" rows={4} placeholder="Catatan tambahan, bundle accessories, atau detail procurement..." /></label></div></section>

        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>03</span><div><h3>Foto & penanggung jawab aset</h3><p>Foto dapat diunggah saat registrasi dan asset dapat langsung diberikan kepada karyawan.</p></div></div>
          <div className="form-grid">
            <div className="span-2"><AssetPhotoPicker title="Foto aset saat registrasi"/></div>
            <label className="span-2">Assign langsung ke karyawan (opsional)<select name="employee_id" defaultValue=""><option value="">Belum ditugaskan — status Available</option>{employees.filter(x=>x.active).map(x=><option key={x.id} value={x.id}>{x.full_name} — {x.employee_code}</option>)}</select><small>Jika dipilih, status otomatis Assigned dan riwayat serah terima dibuat.</small></label>
          </div>
        </section>
      </div>
      <aside className="premium-form-aside">
        <div className="panel onboarding-guide"><div className="guide-icon"><PackagePlus size={22} /></div><h3>Asset onboarding</h3><p>Asset baru akan dibuat sebagai master record dan langsung masuk ke audit lifecycle.</p><ul><li><CheckCircle2 size={15} /> Asset Tag bisa otomatis atau manual</li><li><CheckCircle2 size={15} /> Bisa langsung assign ke karyawan saat registrasi</li><li><CheckCircle2 size={15} /> Warranty masuk monitoring report</li><li><ShieldCheck size={15} /> Perubahan dicatat untuk audit</li></ul></div>
        <div className="form-actions sticky-form-actions"><Link href="/assets" className="button button-secondary">Batal</Link><button className="button button-primary"><Save size={17} /> Simpan asset</button></div>
      </aside>
    </form>
  </>;
}
