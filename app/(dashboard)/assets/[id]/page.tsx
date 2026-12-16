import { requireManager } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CircleDollarSign,
  Clock3,
  FileText,
  FileUp,
  MapPin,
  Pencil,
  QrCode,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  Tag,
  UserRound,
  Wrench,
  Archive,
  ArchiveRestore,
} from "lucide-react";
import { assignAssetAction, returnAssetAction, setAssetStatusAction, transferAssetAction, uploadAssetAttachmentAction, uploadAssetPhotoAction,archiveAssetAction,restoreAssetAction } from "@/app/actions";
import { getAsset, getAssetEvents, getAttachments, getEmployees } from "@/lib/data";
import { requireTenantProfile } from "@/lib/auth";
import { canManage, formatCurrency, formatDate, titleCase } from "@/lib/utils";
import { StatusPill } from "@/components/status-pill";
import { AssetQr } from "@/components/asset-qr";
import { ConfirmSubmit } from "@/components/confirm-submit";

function daysUntil(value: string | null) {
  if (!value) return null;
  return Math.ceil((new Date(value).getTime() - Date.now()) / 86400000);
}

function ageLabel(value: string | null) {
  if (!value) return "Not recorded";
  const months = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / (86400000 * 30.44)));
  if (months < 1) return "< 1 month";
  if (months < 12) return `${months} months`;
  const years = Math.floor(months / 12);
  const remainder = months % 12;
  return remainder ? `${years}y ${remainder}m` : `${years} year${years > 1 ? "s" : ""}`;
}

export default async function AssetDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireManager();
  const { id } = await params;
  const query = await searchParams;
  const [asset, events, employees, attachments, profile] = await Promise.all([
    getAsset(id), getAssetEvents(id), getEmployees(), getAttachments(id), requireTenantProfile(),
  ]);
  if (!asset) notFound();

  const manage = canManage(profile.role) && !asset.archived_at;
  const canEdit = canManage(profile.role);
  const warrantyDays = daysUntil(asset.warranty_until);
  const warrantyState = warrantyDays == null ? "Not recorded" : warrantyDays < 0 ? "Expired" : warrantyDays < 90 ? `${warrantyDays} days left` : "Protected";
  
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    "https://asset.saasten.co.id";
  const value = new URL(
    `/scan/${asset.id}`,
    new URL(baseUrl).origin
  ).toString();

  const monogram = (asset.category_name ?? asset.name).split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return <>
    {query.created && <div className="banner success">Asset berhasil dibuat dan masuk audit lifecycle.</div>}
    {query.updated && <div className="banner success">Asset berhasil diperbarui.</div>}
    {query.restored && <div className="banner success" role="status">Aset berhasil dipulihkan dan kembali ke daftar aktif.</div>}
    {query.archiveError && <div className="banner warning" role="alert">Aset tidak dapat diarsipkan. Selesaikan assignment atau maintenance terlebih dahulu.</div>}
    {query.restoreError && <div className="banner warning" role="alert">Pemulihan aset gagal. Cek permission dan data Supabase.</div>}
    {query.error==="archived" && <div className="banner warning" role="alert">Pulihkan aset sebelum melakukan perubahan.</div>}
    {query.assigned && <div className="banner success" role="status">Aset berhasil diserahkan kepada karyawan dan tercatat dalam riwayat serah terima.</div>}
    {query.returned && <div className="banner success" role="status">Aset berhasil dikembalikan.</div>}
    {query.photoUploaded && <div className="banner success" role="status">Foto aset berhasil disimpan.</div>}
    {query.photoFailed && <div className="banner warning" role="alert">Aset tersimpan, tetapi foto gagal disimpan. Kamu bisa unggah ulang foto pada halaman ini.</div>}
    {query.transferred && <div className="banner success">Aset berhasil ditransfer. Riwayat serah terima telah dicatat.</div>}
    {query.uploaded && <div className="banner success">Attachment uploaded.</div>}
    {query.demoMutation && <div className="banner info">Preview mode: action disimulasikan. Sambungkan Supabase untuk persistence.</div>}

    <div className="page-heading premium-heading asset-page-heading">
      <div>
        <Link href="/assets" className="back-link"><ArrowLeft size={16} /> Asset inventory</Link>
        <div className="asset-title-line"><h1>{asset.asset_tag}</h1>{asset.archived_at?<span className="employee-status is-archived">Diarsipkan</span>:<StatusPill status={asset.status} />}</div>
        <p>{asset.name} · {asset.category_name ?? "Uncategorized"}</p>
      </div>
      <div className="heading-actions">
        <Link href={`/assets/${id}/qr`} className="button button-secondary"><QrCode size={16} /> <span>QR label</span></Link>
        {manage && <Link href={`/assets/${id}/edit`} className="button button-primary"><Pencil size={16} /> <span>Edit asset</span></Link>}
        {canEdit&&asset.archived_at&&<form action={restoreAssetAction}><input type="hidden" name="asset_id" value={id}/><ConfirmSubmit message="Pulihkan aset ini ke daftar aktif?" className="button button-primary"><ArchiveRestore size={16}/> Pulihkan aset</ConfirmSubmit></form>}
        {manage&&["available","retired","lost"].includes(asset.status)&&<form action={archiveAssetAction}><input type="hidden" name="asset_id" value={id}/><ConfirmSubmit message="Arsipkan aset ini? Aset akan disembunyikan dari daftar aktif, tetapi riwayat tetap tersimpan." className="button button-secondary danger-outline"><Archive size={16}/> Arsipkan</ConfirmSubmit></form>}
      </div>
    </div>

    <section className="asset-premium-hero panel">
      <div className="asset-hero-visual-wrap">
        <div className="asset-visual premium-visual">{asset.image_path?<img className="uat-asset-photo" src={`/api/assets/${asset.id}/photo`} alt={`Foto ${asset.name}`}/>:<span>{monogram}</span>}<i /></div>
        <div className="asset-identity">
          <span className="asset-category-chip"><Tag size={13} />{asset.category_name ?? "Asset"}</span>
          <h2>{asset.name}</h2>
          <p>{[asset.brand, asset.model].filter(Boolean).join(" · ") || "Product metadata not recorded"}</p>
          <div className="hero-identity-meta"><span className="mono">SN {asset.serial_number ?? "—"}</span><span>{titleCase(asset.condition)} condition</span></div>
        </div>
      </div>
      <div className="asset-hero-metrics">
        <div><span><UserRound size={15} />Custodian</span><b>{asset.employee_name ?? "Available pool"}</b><small>{asset.employee_email ?? "No active custodian"}</small></div>
        <div><span><MapPin size={15} />Location</span><b>{asset.location_name ?? "Unassigned"}</b><small>Current operating location</small></div>
        <div><span><CircleDollarSign size={15} />Book reference</span><b>{formatCurrency(asset.purchase_price)}</b><small>Acquisition value</small></div>
        <div><span><ShieldCheck size={15} />Warranty</span><b>{warrantyState}</b><small>{formatDate(asset.warranty_until)}</small></div>
      </div>
    </section>

    <section className="asset-health-row">
      <div className="asset-health-card"><div className="health-icon blue"><Clock3 size={18} /></div><div><span>Asset age</span><b>{ageLabel(asset.purchase_date)}</b></div></div>
      <div className="asset-health-card"><div className="health-icon green"><ShieldCheck size={18} /></div><div><span>Condition</span><b>{titleCase(asset.condition)}</b></div></div>
      <div className="asset-health-card"><div className="health-icon violet"><ReceiptText size={18} /></div><div><span>PO reference</span><b>{asset.po_number ?? "Not recorded"}</b></div></div>
      <div className="asset-health-card"><div className="health-icon amber"><FileText size={18} /></div><div><span>Documents</span><b>{attachments.length} attached</b></div></div>
    </section>

    <section className="asset-detail-layout">
      <div className="asset-detail-main">
        <article className="panel detail-section-card">
          <div className="panel-head padded"><div><span className="section-kicker">Master record</span><h3>Asset information</h3><p>Core identity, procurement, and ownership information.</p></div></div>
          <div className="detail-data-grid">
            <div><span>Serial number</span><b className="mono-value">{asset.serial_number ?? "—"}</b></div>
            <div><span>Category</span><b>{asset.category_name ?? "—"}</b></div>
            <div><span>Condition</span><b>{titleCase(asset.condition)}</b></div>
            <div><span>Vendor</span><b>{asset.vendor_name ?? "—"}</b></div>
            <div><span>Purchase date</span><b>{formatDate(asset.purchase_date)}</b></div>
            <div><span>Purchase value</span><b>{formatCurrency(asset.purchase_price)}</b></div>
            <div><span>PO number</span><b>{asset.po_number ?? "—"}</b></div>
            <div><span>Warranty until</span><b>{formatDate(asset.warranty_until)}</b></div>
            <div className="detail-span-2"><span>Notes</span><b>{asset.notes ?? "No operational notes have been recorded for this asset."}</b></div>
          </div>
        </article>

        {manage&&<article className="panel detail-section-card"><div className="panel-head padded"><div><span className="section-kicker">ASSET PHOTO</span><h3>Foto Aset</h3><p>Foto utama aset untuk memudahkan identifikasi saat stock opname.</p></div></div><form action={uploadAssetPhotoAction} className="inline-upload"><input type="hidden" name="asset_id" value={asset.id}/><label>Upload foto (JPG, PNG, WebP, maksimal 4 MB)<input type="file" name="asset_photo" accept="image/jpeg,image/png,image/webp" required/></label><button className="button button-secondary">Simpan foto</button></form></article>}
        <article className="panel detail-section-card">
          <div className="panel-head padded"><div><span className="section-kicker">Evidence</span><h3>Documents & attachments</h3><p>Invoice, BAST, warranty, photo, and supporting evidence.</p></div>{manage && <span className="count-chip">{attachments.length} files</span>}</div>
          <div className="premium-attachment-list">
            {attachments.map((attachment) => <a key={attachment.id} href={`/api/attachments/${attachment.id}`} className="attachment-row premium-attachment"><div className="file-icon"><FileText size={17} /></div><div><b>{attachment.file_name}</b><span>{attachment.mime_type ?? "file"} · {attachment.size_bytes ? `${Math.ceil(attachment.size_bytes / 1024)} KB` : "—"}</span></div><span className="attachment-open">Open</span></a>)}
            {!attachments.length && <div className="empty-inline-card"><FileText size={22} /><div><b>No documents yet</b><span>Upload invoice, warranty, handover evidence, or asset photos.</span></div></div>}
          </div>
          {manage && <form action={uploadAssetAttachmentAction} className="inline-upload"><input type="hidden" name="asset_id" value={asset.id} /><label><FileUp size={16} /><span>Choose file</span><input type="file" name="file" required /></label><button className="button button-secondary"><FileUp size={16} /> Upload document</button></form>}
        </article>

        <article className="panel timeline-panel premium-timeline-panel">
          <div className="panel-head padded"><div><span className="section-kicker">Audit trail</span><h3>Lifecycle history</h3><p>Immutable activity from registration through assignment and service.</p></div><span className="count-chip">{events.length} events</span></div>
          <div className="timeline premium-timeline">
            {events.map((event) => <div key={event.id} className="timeline-item"><i /><div className="timeline-date">{formatDate(event.created_at, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</div><div><b>{titleCase(event.event_type)}</b><p>{event.notes ?? `${event.from_status ?? "—"} → ${event.to_status ?? "—"}`}</p><small>{event.employee_name ? `Employee: ${event.employee_name} · ` : ""}{event.actor_name ? `By ${event.actor_name}` : ""}</small></div></div>)}
          </div>
        </article>
      </div>

      <aside className="asset-detail-aside">
        <article className="panel qr-premium-card">
          <div className="qr-card-head"><span>Digital asset label</span><Link href={`/assets/${id}/qr`}>Print</Link></div>
          
          <AssetQr value={value} label={asset.asset_tag} size={132} />

          <p>Scan to open this asset record securely.</p>
        </article>

        {manage && <article className="panel asset-ops-panel">
          <div className="panel-head padded"><div><span className="section-kicker">Operations</span><h3>Lifecycle action</h3><p>Transition this asset with an auditable action.</p></div></div>
          {asset.status === "available" && <form action={assignAssetAction} className="compact-form premium-compact-form"><input type="hidden" name="asset_id" value={asset.id} /><label>Assign to<select name="employee_id" required defaultValue=""><option value="" disabled>Pilih employee</option>{employees.filter((employee) => employee.active).map((employee) => <option key={employee.id} value={employee.id}>{employee.full_name} — {employee.department}</option>)}</select></label><label>Condition out<select name="condition_out" defaultValue={asset.condition}><option value="new">New</option><option value="good">Good</option><option value="fair">Fair</option><option value="poor">Poor</option><option value="repair">Repair</option></select></label><label>Notes<input name="notes" placeholder="Onboarding / replacement..." /></label><button className="button button-primary full-button"><UserRound size={16} /> Assign asset</button></form>}
          {asset.status === "assigned" && <form action={returnAssetAction} className="compact-form premium-compact-form"><input type="hidden" name="asset_id" value={asset.id} /><label>Condition on return<select name="condition" defaultValue="good"><option value="good">Good</option><option value="fair">Fair</option><option value="poor">Poor</option><option value="repair">Repair</option></select></label><label>Return notes<input name="notes" placeholder="Condition, accessories, handover notes..." /></label><button className="button button-primary full-button"><RotateCcw size={16} /> Return asset</button></form>}
          {asset.status === "assigned" && <form action={transferAssetAction} className="compact-form separated premium-compact-form"><input type="hidden" name="asset_id" value={asset.id}/><div className="section-title"><span>↔</span><div><h3>Transfer antar karyawan</h3><p>Menutup penugasan lama dan mencatat penerima baru secara otomatis.</p></div></div><label>Penerima baru<select name="employee_id" required defaultValue=""><option value="" disabled>Pilih karyawan</option>{employees.filter(e=>e.active&&e.id!==asset.assigned_to).map(e=><option key={e.id} value={e.id}>{e.full_name} — {e.department}</option>)}</select></label><label>Kondisi saat transfer<select name="condition_out" defaultValue={asset.condition}><option value="new">Baru</option><option value="good">Baik</option><option value="fair">Cukup</option><option value="poor">Buruk</option><option value="repair">Perlu perbaikan</option></select></label><label>Catatan<input name="notes" placeholder="Serah terima langsung ke karyawan baru"/></label><button className="button button-secondary full-button"><UserRound size={16}/> Transfer aset</button></form>}
          {asset.status !== "retired" && <form action={setAssetStatusAction} className="compact-form separated premium-compact-form"><input type="hidden" name="asset_id" value={asset.id} /><label>Change status<select name="status" defaultValue={asset.status === "maintenance" ? "available" : "maintenance"}><option value="maintenance">Maintenance</option><option value="available">Available</option><option value="lost">Lost</option><option value="retired">Retired</option></select></label><label>Reason / notes<input name="notes" placeholder="Required operational context" /></label><button className="button button-secondary full-button"><Wrench size={16} /> Apply status</button></form>}
        </article>}

        <article className="panel ownership-card">
          <div className="ownership-icon"><Building2 size={18} /></div>
          <div><span>Record ownership</span><b>{profile.organization_name ?? "Workspace"}</b><small>Dibatasi untuk workspace perusahaan melalui kebijakan akses database.</small></div>
        </article>
      </aside>
    </section>
  </>;
}
