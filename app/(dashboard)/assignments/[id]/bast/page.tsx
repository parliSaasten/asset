
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileCheck2 } from "lucide-react";

import { requireManager } from "@/lib/auth";
import {
  getAsset,
  getAssignments,
  getOrganization,
} from "@/lib/data";

import { formatDate, titleCase } from "@/lib/utils";
import { PrintDocumentButton } from "@/components/print-document-button";

type BastPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BastPage({
  params,
}: BastPageProps) {
  const profile = await requireManager();

  const { id } = await params;

  // Ambil data assignment dan organisasi
  const [assignments, org] = await Promise.all([
    getAssignments(),
    getOrganization(),
  ]);

  // Temukan transaksi assignment
  const record = assignments.find(
    (assignment) => assignment.id === id
  );

  if (!record) {
    notFound();
  }

  // Ambil informasi aset
  const asset = await getAsset(record.asset_id);

  if (!asset) {
    notFound();
  }

  // Referensi unik untuk setiap transaksi assignment
  // Menggunakan UUID lengkap agar tidak terjadi
  // duplikasi antartransaksi.
  const assignmentYear = new Date(
    record.assigned_at
  ).getFullYear();

  const ref = [
    "BAST",
    assignmentYear,
    asset.asset_tag,
    record.id.toUpperCase(),
  ].join("/");

  const companyName =
    org?.name ??
    profile.organization_name ??
    "Perusahaan";

  const employeeName =
    record.employee_name ?? "—";

  const brandModel =
    [asset.brand, asset.model]
      .filter(Boolean)
      .join(" / ") || "—";

  const assignedDate = formatDate(
    record.assigned_at
  );

  const generatedDate = formatDate(
    new Date().toISOString()
  );

  return (
    <>
      {/* TOOLBAR */}
      <div className="bast-toolbar no-print">
        <Link
          href="/assignments"
          className="button button-secondary"
        >
          <ArrowLeft size={15} />
          Kembali ke Assignment
        </Link>

        <PrintDocumentButton />
      </div>

      {/* BAST DOCUMENT */}
      <article className="bast-page bast-print-sheet">
        {/* COMPANY HEADER */}
        <header className="bast-header">
          <div className="bast-logo">
            <FileCheck2 size={25} />
          </div>

          <div>
            <strong>{companyName}</strong>

            <span>
              Unit IT / Pengelolaan Aset Internal
            </span>
          </div>
        </header>

        {/* DOCUMENT TITLE */}
        <h1>BERITA ACARA SERAH TERIMA ASET</h1>

        <p className="bast-ref">
          Referensi: {ref}
        </p>

        {/* INTRODUCTION */}
        <p>
          Pada tanggal{" "}
          <strong>{assignedDate}</strong>, telah
          dilakukan serah terima aset milik perusahaan
          kepada karyawan dengan rincian berikut:
        </p>

        {/* ASSET INFORMATION */}
        <h2>Informasi aset</h2>

        <table className="bast-table">
          <tbody>
            <tr>
              <th>Nomor inventaris</th>
              <td>{asset.asset_tag}</td>
            </tr>

            <tr>
              <th>Nama / jenis aset</th>
              <td>{asset.name}</td>
            </tr>

            <tr>
              <th>Merk / model</th>
              <td>{brandModel}</td>
            </tr>

            <tr>
              <th>Nomor seri</th>
              <td>{asset.serial_number || "—"}</td>
            </tr>

            <tr>
              <th>Kondisi saat diserahkan</th>
              <td>
                {titleCase(record.condition_out)}
              </td>
            </tr>

            <tr>
              <th>Tanggal serah terima</th>
              <td>{assignedDate}</td>
            </tr>

            <tr>
              <th>Penerima</th>
              <td>{employeeName}</td>
            </tr>

            <tr>
              <th>Lokasi kerja</th>
              <td>{asset.location_name ?? "—"}</td>
            </tr>
          </tbody>
        </table>

        {/* RESPONSIBILITIES */}
        <h2>Pernyataan dan tanggung jawab</h2>

        <p>
          Aset di atas diserahkan untuk menunjang
          pekerjaan. Penerima berkewajiban menjaga,
          menggunakan secara wajar, melaporkan
          kerusakan/kehilangan, dan mengembalikan aset
          kepada IT sesuai prosedur perusahaan.
        </p>

        <p>
          Dokumen ini merupakan bukti administrasi
          serah terima. Periksa kembali data master
          aset (terutama bila aset pernah dipindahkan)
          sebelum penandatanganan. Pengesahan dilakukan
          setelah para pihak menandatangani dokumen.
        </p>

        {/* SIGNATURES */}
        <div className="bast-signatures">
          <div>
            <span>Diserahkan oleh (IT)</span>

            <div className="bast-sign-space" />

            <b>__________________________</b>

            <small>
              Nama / tanda tangan / tanggal
            </small>
          </div>

          <div>
            <span>Diterima oleh (Karyawan)</span>

            <div className="bast-sign-space" />

            <b>{employeeName}</b>

            <small>
              Nama / tanda tangan / tanggal
            </small>
          </div>
        </div>

        {/* DOCUMENT FOOTER */}
        <footer className="bast-footer">
          AssetFlow Internal · BAST generated{" "}
          {generatedDate} · Belum ditandatangani
          secara elektronik
        </footer>
      </article>
    </>
  );
}
