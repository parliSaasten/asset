
import { requireManager } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Printer } from "lucide-react";
import { getAsset } from "@/lib/data";
import { AssetQr } from "@/components/asset-qr";

export default async function AssetQrPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireManager();

  const { id } = await params;
  const asset = await getAsset(id);

  if (!asset) {
    notFound();
  }

  // Gunakan URL dari environment Production.
  // Jangan fallback ke localhost.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (!appUrl) {
    throw new Error(
      "NEXT_PUBLIC_APP_URL belum dikonfigurasi."
    );
  }

  // Normalisasi URL agar tidak menghasilkan double slash.
  const origin = new URL(appUrl).origin;

  // QR akan membuka halaman detail aset.
  const value = new URL(
    `/assets/${asset.id}`,
    origin
  ).toString();

  return (
    <>
      <div className="page-heading no-print">
        <div>
          <Link
            href={`/assets/${id}`}
            className="back-link"
          >
            <ArrowLeft size={16} />
            Asset detail
          </Link>

          <span className="eyebrow">Asset label</span>
          <h1>QR Label</h1>
          <p>Print dan tempelkan label ini pada asset.</p>
        </div>

        <button className="button button-secondary print-hint">
          <Printer size={16} />
          Ctrl+P / Print
        </button>
      </div>

      <div className="label-sheet">
        <div className="asset-label">
          <div className="label-brand">AssetFlow</div>

          <AssetQr
            value={value}
            label={asset.asset_tag}
          />

          <h2>{asset.name}</h2>
          <p>{asset.serial_number ?? "No serial"}</p>
        </div>
      </div>
    </>
  );
}
