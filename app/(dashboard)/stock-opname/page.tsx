
import Link from "next/link";
import {
  ScanLine,
  ClipboardCheck,
  MapPin,
  ArrowRight,
} from "lucide-react";

import { createStocktakeAction } from "@/app/actions";
import { ActionSubmitButton } from "@/components/action-submit-button";
import { getStocktakeSessions } from "@/lib/internal-operations";
import { getLocations } from "@/lib/data";
import { requireManager } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

type SearchParams = Record<
  string,
  string | string[] | undefined
>;

export default async function StockOpnamePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireManager();

  const params = await searchParams;

  const [sessions, locations] = await Promise.all([
    getStocktakeSessions(),
    getLocations(),
  ]);

  const open = sessions.filter(
    (session) => session.status === "open"
  ).length;

  return (
    <>
      <div className="page-heading premium-heading">
        <div>
          <span className="eyebrow">
            ASSET CONTROL
          </span>

          <h1>Stock Opname</h1>

          <p>
            Verifikasi keberadaan fisik, kondisi,
            dan lokasi aset menggunakan Asset Tag
            atau QR.
          </p>
        </div>
      </div>

      {params.demoMutation && (
        <div className="banner info">
          Mode preview: data pemeriksaan tidak disimpan.
          Gunakan Supabase untuk operasional nyata.
        </div>
      )}

      <div className="internal-grid">
        <div className="panel internal-stat">
          <span>Total sesi pemeriksaan</span>
          <strong>{sessions.length}</strong>
          <small>Riwayat audit inventaris</small>
        </div>

        <div className="panel internal-stat">
          <span>Sesi berjalan</span>
          <strong>{open}</strong>
          <small>
            Masih dapat menerima verifikasi
          </small>
        </div>

        <div className="panel internal-stat">
          <span>Sesi selesai</span>
          <strong>{sessions.length - open}</strong>
          <small>
            Hasil dapat ditinjau kembali
          </small>
        </div>
      </div>

      <div className="internal-layout">
        <section className="panel internal-panel">
          <h3>Riwayat stock opname</h3>

          <p>
            Buka sebuah sesi untuk memeriksa aset
            atau melihat temuannya. Aset yang belum
            dipindai tidak otomatis ditandai hilang.
          </p>

          <div className="internal-list">
            {sessions.map((session) => (
              <Link
                href={`/stock-opname/${session.id}`}
                className="internal-list-row"
                key={session.id}
              >
                <span>
                  <b>{session.title}</b>
                  <small>
                    {formatDate(session.created_at)}
                    {" · "}
                    {session.location_name ??
                      "Semua lokasi"}
                  </small>
                </span>

                <span
                  className={`internal-pill ${
                    session.status === "open"
                      ? "warning"
                      : "success"
                  }`}
                >
                  {session.status === "open"
                    ? "Berjalan"
                    : "Selesai"}
                </span>

                <ArrowRight size={16} />
              </Link>
            ))}

            {!sessions.length && (
              <div className="internal-empty">
                <ScanLine size={26} />

                <p>
                  Belum ada sesi. Buat pemeriksaan
                  pertama di panel sebelah kanan.
                </p>
              </div>
            )}
          </div>
        </section>

        <aside className="panel internal-panel">
          <h3>
            <ClipboardCheck
              size={17}
              style={{
                verticalAlign: "middle",
                marginRight: 8,
              }}
            />
            Mulai stock opname
          </h3>

          <p>
            Buat satu sesi per periode atau lokasi.
            Semua verifikasi dicatat beserta waktu
            dan petugas IT.
          </p>

          <form
            action={createStocktakeAction}
            className="compact-form"
          >
            <label>
              Nama sesi
              <input
                name="title"
                required
                minLength={3}
                maxLength={120}
                placeholder="Stock Opname Desember 2026"
              />
            </label>

            <label>
              <MapPin size={13} />
              Fokus lokasi (opsional)

              <select
                name="location_id"
                defaultValue=""
              >
                <option value="">
                  Seluruh lokasi
                </option>

                {locations.map((location) => (
                  <option
                    key={location.id}
                    value={location.id}
                  >
                    {location.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Catatan
              <textarea
                name="notes"
                rows={3}
                maxLength={1000}
                placeholder="Periode, PIC, area pemeriksaan..."
              />
            </label>

            <ActionSubmitButton
              pendingText="Membuat sesi..."
              className="button button-primary af-action-button"
            >
              <ScanLine size={16} />
              <span>Buat sesi</span>
            </ActionSubmitButton>
          </form>
        </aside>
      </div>
    </>
  );
}
