
import { requireManager } from "@/lib/auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAsset } from "@/lib/data";
import { AssetQr } from "@/components/asset-qr";
import { PrintDocumentButton } from "@/components/print-document-button";

export default async function AssetQrPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Halaman untuk mencetak label tetap
  // hanya dapat diakses oleh Manager/Admin.
  await requireManager();

  const { id } = await params;

  const asset = await getAsset(id);

  if (!asset) {
    notFound();
  }

  // ============================================
  // QR CODE URL CONFIGURATION
  // ============================================

  // Gunakan domain dari environment aplikasi.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (!appUrl) {
    throw new Error(
      "NEXT_PUBLIC_APP_URL belum dikonfigurasi."
    );
  }

  // Normalisasi domain agar tidak terjadi
  // double slash pada URL QR.
  const origin = new URL(appUrl).origin;

  // Arahkan QR ke Public Asset Scanner.
  // Halaman ini dapat dibuka tanpa login.
  const value = new URL(
    `/scan/${asset.id}`,
    origin
  ).toString();

  // ============================================
  // RENDER QR LABEL
  // ============================================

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

          <span className="eyebrow">
            Asset label
          </span>

          <h1>QR Label</h1>

          <p>
            Print dan tempelkan label ini pada asset.
          </p>
        </div>

        <PrintDocumentButton
          label="Ctrl+P / Print"
          className="button button-secondary print-hint no-print"
        />
      </div>

      <div className="label-sheet">
        <div className="asset-label">
          <div className="label-brand">
            AssetFlow
          </div>

          <AssetQr
            value={value}
            label={asset.asset_tag}
          />

          <h2>{asset.name}</h2>

          <p>
            {asset.serial_number ?? "No serial"}
          </p>
        </div>
      </div>

      {/* =====================================
          QR DESTINATION VERIFICATION
          Ditampilkan di layar,
          tidak ikut dicetak.
          ===================================== */}

      <div
        className="no-print"
        style={{
          textAlign: "center",
          marginTop: 20,
          padding: 12,
          overflowWrap: "anywhere",
        }}
      >
        <strong>
          URL tujuan QR:
        </strong>

        <p>{value}</p>
      </div>
    </>
  );
}
