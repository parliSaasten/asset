import { requireManager } from "@/lib/auth";
import Link from "next/link";
import { Download, Filter, Plus, Search, Upload } from "lucide-react";
import { getAssets } from "@/lib/data";
import { AssetListView } from "@/components/asset-list-view";

export default async function AssetsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {await requireManager();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "all";
  const assets = await getAssets(q, status);

  return (
    <>
      {params.demoMutation && <div className="banner info">Preview mode aktif. Mutation dinonaktifkan; sambungkan Supabase untuk menyimpan perubahan.</div>}
      {params.imported && <div className="banner success">Imported {String(params.imported)} assets.</div>}
      {params.archived && <div className="banner success" role="status">Aset berhasil diarsipkan tanpa menghapus riwayat penugasan.</div>}

      <div className="page-heading premium-heading">
        <div>
          <span className="eyebrow">Inventory workspace</span>
          <h1>Aset Kantor</h1>
          <p>Kelola inventory, ownership, condition, dan lifecycle dari satu workspace.</p>
        </div>
        <div className="heading-actions">
          <Link href="/assets/import" className="button button-secondary desktop-action"><Upload size={16} /> Import</Link>
          <a href="/api/export/assets" data-action-toast="Mengunduh file CSV inventaris aset..." data-action-toast-title="Export Data" data-action-toast-type="info" className="button button-secondary desktop-action"><Download size={16} /> Export</a>
          <Link href="/assets/new" className="button button-primary"><Plus size={17} /> Tambah asset</Link>
        </div>
      </div>

      <div className="asset-overview-strip">
        <div><span>Portfolio</span><b>{assets.length}</b><small>matching assets</small></div>
        <div><span>Status filter</span><b className="capitalize">{status === "all" ? "All assets" : status}</b><small>active view</small></div>
        <div><span>Search</span><b>{q || "All records"}</b><small>query scope</small></div>
      </div>

      <div className="panel table-panel premium-table-panel">
        <div className="table-toolbar">
          <form className="search-form">
            <div className="input-icon grow"><Search size={17} /><input name="q" defaultValue={q} placeholder="Cari asset tag, nama, serial number..." /></div>
            <select name="status" defaultValue={status} aria-label="Filter status">
              <option value="all">Semua status</option>
              <option value="available">Available</option>
              <option value="assigned">Assigned</option>
              <option value="maintenance">Maintenance</option>
              <option value="retired">Retired</option>
              <option value="lost">Lost</option>
              <option value="archived">Diarsipkan</option>
            </select>
            <button className="button button-secondary"><Filter size={16} /> <span>Filter</span></button>
          </form>
          <span className="result-count">{assets.length} results</span>
        </div>
        <AssetListView assets={assets} />
      </div>
    </>
  );
}
