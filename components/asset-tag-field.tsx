"use client";
import { useState } from "react";
import type { Organization } from "@/lib/types";

export function AssetTagField({ org }: { org: Organization | null }) {
  const policy = org?.asset_number_mode ?? "hybrid";
  const [manual, setManual] = useState(policy === "manual");
  const prefix = org?.asset_prefix || "AST";
  const next = String(org?.asset_number_next ?? 1).padStart(org?.asset_number_padding ?? 6, "0");
  return <div className="asset-tag-control">
    <div className="section-title"><span>00</span><div><h3>Asset Tag / Nomor Inventaris</h3><p>Pilih nomor otomatis atau masukkan kode inventaris perusahaan.</p></div></div>
    <div className="form-grid">
      <label>Metode penomoran
        <select value={manual ? "manual" : "automatic"} onChange={e=>setManual(e.target.value === "manual")} disabled={policy !== "hybrid"}>
          {policy !== "manual" && <option value="automatic">Generate otomatis</option>}
          {policy !== "automatic" && <option value="manual">Isi manual</option>}
        </select>
      </label>
      {manual ? <label>Asset Tag *
        <input name="asset_tag" placeholder="IT-LPT-001" maxLength={40} minLength={2} pattern="[A-Za-z0-9][A-Za-z0-9_./-]{1,39}" required autoCapitalize="characters" />
      </label> : <div className="tag-preview"><span>Preview nomor berikutnya (estimasi)</span><strong>{prefix}-{next}</strong><small>Nomor final diberikan database saat disimpan.</small></div>}
    </div>
    <p className="admin-note">Kode harus unik dalam organisasi, 2–40 karakter, hanya huruf, angka, titik, slash, underscore, dan tanda hubung. Pengaturan: Administration → Organization.</p>
  </div>;
}
