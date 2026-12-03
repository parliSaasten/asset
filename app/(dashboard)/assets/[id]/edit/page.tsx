import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, PencilLine, Save, ShieldCheck } from "lucide-react";
import { updateAssetAction } from "@/app/actions";
import { getAsset, getCategories, getLocations, getVendors } from "@/lib/data";
import { requireManager } from "@/lib/auth";
import { AssetPhotoPicker } from "@/components/asset-photo-picker";

export default async function EditAssetPage({ params, searchParams }: { params: Promise<{ id: string }>;searchParams:Promise<{error?:string}> }) {
  await requireManager();
  const { id } = await params;
  const query=await searchParams;
  const [asset, categories, locations, vendors] = await Promise.all([getAsset(id), getCategories(), getLocations(), getVendors()]);
  const profile = await requireManager();
  if (!asset) notFound();
  return <>
    {query.error==="invalid-photo"&&<div className="banner warning" role="alert">Foto harus JPG, PNG, atau WebP maksimal 4 MB.</div>}
    {query.error==="duplicate-tag"&&<div className="banner warning" role="alert">Asset Tag sudah digunakan. Gunakan nomor yang unik.</div>}
    <div className="page-heading premium-heading"><div><Link href={`/assets/${id}`} className="back-link"><ArrowLeft size={16} /> {asset.asset_tag}</Link><span className="eyebrow">Master data</span><h1>Edit asset</h1><p>Perbarui informasi asset tanpa menghapus lifecycle history atau audit evidence.</p></div></div>
    <form action={updateAssetAction} className="premium-form-layout"><input type="hidden" name="id" value={asset.id} />
      <div className="premium-form-main">
        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>00</span><div><h3>Asset Tag</h3><p>Nomor inventaris yang sudah digunakan dapat dikoreksi oleh Super Admin dengan audit trail.</p></div></div>
          {profile.role === "super_admin" ? <label>Asset Tag<input name="asset_tag" defaultValue={asset.asset_tag} required minLength={2} maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9_./-]{1,39}" /></label>
            : <div className="tag-preview"><strong>{asset.asset_tag}</strong><small>Perubahan nomor hanya untuk Super Admin.</small></div>}
        </section>
        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>01</span><div><h3>Asset information</h3><p>Identity, category, condition, and operating location.</p></div></div><div className="form-grid"><label>Nama asset *<input name="name" defaultValue={asset.name} required /></label><label>Category<select name="category_id" defaultValue={asset.category_id ?? ""}><option value="">Pilih category</option>{categories.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label><label>Serial number<input name="serial_number" defaultValue={asset.serial_number ?? ""} /></label><label>Condition<select name="condition" defaultValue={asset.condition}><option value="new">New</option><option value="good">Good</option><option value="fair">Fair</option><option value="poor">Poor</option><option value="repair">Repair</option></select></label><label>Brand<input name="brand" defaultValue={asset.brand ?? ""} /></label><label>Model<input name="model" defaultValue={asset.model ?? ""} /></label><label className="span-2">Location<select name="location_id" defaultValue={asset.location_id ?? ""}><option value="">Pilih location</option>{locations.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label></div></section>
        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>02</span><div><h3>Procurement & warranty</h3><p>Purchase reference and financial traceability.</p></div></div><div className="form-grid"><label>Purchase date<input name="purchase_date" type="date" defaultValue={asset.purchase_date ?? ""} /></label><label>Purchase price<input name="purchase_price" type="number" min="0" defaultValue={asset.purchase_price ?? ""} /></label><label>Vendor<select name="vendor_id" defaultValue={asset.vendor_id ?? ""}><option value="">Pilih vendor</option>{vendors.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label><label>PO number<input name="po_number" defaultValue={asset.po_number ?? ""} /></label><label>Warranty until<input name="warranty_until" type="date" defaultValue={asset.warranty_until ?? ""} /></label><label className="span-2">Notes<textarea name="notes" rows={4} defaultValue={asset.notes ?? ""} /></label></div></section>
        <section className="panel form-panel premium-form-panel"><div className="section-title"><span>03</span><div><h3>Foto aset</h3><p>Ganti foto utama perangkat tanpa membuat record aset baru.</p></div></div><AssetPhotoPicker existingImage={!!asset.image_path} existingUrl={`/api/assets/${asset.id}/photo`} title="Perbarui foto perangkat" /></section>
      </div>
      <aside className="premium-form-aside"><div className="panel onboarding-guide"><div className="guide-icon"><PencilLine size={22} /></div><h3>Safe master update</h3><p>Perubahan ini hanya memperbarui master data. Lifecycle history tetap utuh untuk audit.</p><ul><li><CheckCircle2 size={15} /> Perubahan Asset Tag tercatat di audit log</li><li><CheckCircle2 size={15} /> Assignment history tidak dihapus</li><li><CheckCircle2 size={15} /> Audit trail tetap immutable</li><li><ShieldCheck size={15} /> Tenant boundary tetap aktif</li></ul></div><div className="form-actions sticky-form-actions"><Link href={`/assets/${id}`} className="button button-secondary">Batal</Link><button className="button button-primary"><Save size={17} /> Simpan perubahan</button></div></aside>
    </form>
  </>;
}
