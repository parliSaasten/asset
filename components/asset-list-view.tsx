import Link from "next/link";
import { ArrowUpRight, MapPin, PackageSearch, UserRound, Pencil, ArchiveRestore, Archive } from "lucide-react";
import type { Asset } from "@/lib/types";
import { formatCurrency, titleCase } from "@/lib/utils";
import { StatusPill } from "@/components/status-pill";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { archiveAssetAction, restoreAssetAction } from "@/app/actions";

function assetMonogram(asset: Asset) {
  const source = asset.category_name || asset.name || "Asset";
  return source.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export function AssetListView({ assets }: { assets: Asset[] }) {
  if (assets.length === 0) {
    return <div className="empty-state premium-empty"><div className="empty-icon"><PackageSearch size={30} /></div><h3>Tidak ada asset ditemukan</h3><p>Ubah filter pencarian atau daftarkan asset baru untuk mulai membangun inventory.</p><Link href="/assets/new" className="button button-primary">Tambah asset</Link></div>;
  }

  return (
    <>
      <div className="asset-desktop-table table-scroll">
        <table>
          <thead><tr><th>Asset</th><th>Serial</th><th>Category</th><th>User / Location</th><th>Status</th><th>Condition</th><th>Value</th><th /></tr></thead>
          <tbody>
            {assets.map((asset) => (
              <tr key={asset.id}>
                <td><div className="asset-cell"><div className="asset-icon premium">{asset.image_path?<img className="uat-list-photo" src={`/api/assets/${asset.id}/photo`} alt=""/>:assetMonogram(asset)}</div><div><b>{asset.name}</b><span>{asset.asset_tag}</span></div></div></td>
                <td className="mono">{asset.serial_number ?? "—"}</td>
                <td>{asset.category_name ?? "—"}</td>
                <td><b className="subtle-bold">{asset.employee_name ?? asset.location_name ?? "Unassigned"}</b></td>
                <td>{asset.archived_at?<span className="employee-status is-archived">Diarsipkan</span>:<StatusPill status={asset.status} />}</td>
                <td><span className="condition-pill">{titleCase(asset.condition)}</span></td>
                <td>{formatCurrency(asset.purchase_price)}</td>
                <td><div className="asset-row-actions"><Link className="asset-row-action" href={`/assets/${asset.id}`} aria-label={`Detail ${asset.asset_tag}`} title="Lihat detail"><ArrowUpRight size={16}/></Link>{!asset.archived_at&&<Link className="asset-row-action" href={`/assets/${asset.id}/edit`} aria-label={`Edit ${asset.asset_tag}`} title="Edit aset"><Pencil size={15}/></Link>}{asset.archived_at?<form action={restoreAssetAction}><input type="hidden" name="asset_id" value={asset.id}/><ConfirmSubmit className="asset-row-action" title="Pulihkan aset" aria-label={`Pulihkan ${asset.asset_tag}`} message={`Pulihkan aset ${asset.asset_tag} ke daftar aktif?`}><ArchiveRestore size={15}/></ConfirmSubmit></form>:(["available","lost","retired"].includes(asset.status)&&<form action={archiveAssetAction}><input type="hidden" name="asset_id" value={asset.id}/><ConfirmSubmit className="asset-row-action" title="Arsipkan aset" aria-label={`Arsipkan ${asset.asset_tag}`} message={`Arsipkan aset ${asset.asset_tag}? Data dan histori tetap disimpan.`}><Archive size={15}/></ConfirmSubmit></form>)}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="asset-mobile-list">
        {assets.map((asset) => (
          <Link href={`/assets/${asset.id}`} className="asset-mobile-card" key={asset.id}>
            <div className="asset-mobile-card-top">
              <div className="asset-icon premium large">{asset.image_path?<img className="uat-list-photo" src={`/api/assets/${asset.id}/photo`} alt=""/>:assetMonogram(asset)}</div>
              <div className="asset-mobile-title"><b>{asset.name}</b><span>{asset.asset_tag} · {asset.category_name ?? "Uncategorized"}</span></div>
              <ArrowUpRight size={18} className="mobile-card-arrow" />
            </div>
            <div className="asset-mobile-status">{asset.archived_at?<span className="employee-status is-archived">Diarsipkan</span>:<StatusPill status={asset.status} />}<span className="condition-pill">{titleCase(asset.condition)}</span></div>
            <div className="asset-mobile-meta">
              <span><UserRound size={14} />{asset.employee_name ?? "Not assigned"}</span>
              <span><MapPin size={14} />{asset.location_name ?? "No location"}</span>
            </div>
            <div className="asset-mobile-value"><span>Acquisition value</span><b>{formatCurrency(asset.purchase_price)}</b></div>
          </Link>
        ))}
      </div>
    </>
  );
}
