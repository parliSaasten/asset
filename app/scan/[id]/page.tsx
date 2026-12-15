
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Informasi Aset | AssetFlow",
  description: "Informasi identifikasi aset PT Saasten Technologies",
  robots: {
    index: false,
    follow: false,
  },
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ============================================
// TYPES
// ============================================

type PublicAsset = {
  asset_tag: string;
  asset_name: string;
  brand: string | null;
  model: string | null;
  asset_condition: string | null;
  asset_status: string | null;
};

type AssetScanRecord = {
  id: string;
  organization_id: string;
  image_path: string | null;
  serial_number: string | null;
  status: string;
  assigned_to: string | null;
  public_scan_enabled: boolean;
  public_show_assignee: boolean;
};

type EmployeeScanRecord = {
  full_name: string | null;
};

// ============================================
// HELPERS
// ============================================

function formatValue(value: string | null | undefined): string {
  if (!value) return "—";

  const normalized = value.trim().replace(/_/g, " ");

  if (!normalized) return "—";

  return normalized
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getInitials(name: string | null): string {
  if (!name) return "?";

  const words = name.trim().split(/\s+/);

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div
      style={{
        padding: "14px 0",
        borderBottom: "1px solid #e8edf5",
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: "#7c8ba4",
          marginBottom: 5,
        }}
      >
        {label}
      </div>

      <strong
        style={{
          fontSize: 15,
          color: "#12213a",
        }}
      >
        {formatValue(value)}
      </strong>
    </div>
  );
}

// ============================================
// PUBLIC ASSET SCANNER PAGE
// ============================================

export default async function PublicAssetScanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // ------------------------------------------
  // 1. Validate Asset ID
  // ------------------------------------------

  if (!UUID_REGEX.test(id)) {
    notFound();
  }

  // ------------------------------------------
  // 2. Validate Environment Variables
  // ------------------------------------------

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const publicKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !publicKey || !serviceKey) {
    throw new Error(
      "Konfigurasi Supabase untuk Public Asset Scanner belum lengkap."
    );
  }

  // ------------------------------------------
  // 3. Public Supabase Client
  // ------------------------------------------

  // Client ini tidak menggunakan sesi login.
  const publicClient = createClient(
    supabaseUrl,
    publicKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  // ------------------------------------------
  // 4. Verify Public Access
  // ------------------------------------------

  const {
    data: publicAsset,
    error: publicError,
  } = await publicClient
    .rpc("get_public_asset_scan", {
      p_asset_id: id,
    })
    .maybeSingle()
    .overrideTypes<PublicAsset, { merge: false }>();

  if (publicError) {
    console.error(
      "Public asset scan RPC error:",
      publicError.code,
      publicError.message
    );

    throw new Error(
      "Gagal memverifikasi informasi aset publik."
    );
  }

  if (!publicAsset) {
    notFound();
  }

  // ------------------------------------------
  // 5. Server-Only Admin Client
  // ------------------------------------------

  // Service role hanya boleh digunakan di server.
  // Jangan pernah meneruskan serviceKey ke browser.
  const admin = createClient(
    supabaseUrl,
    serviceKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  // ------------------------------------------
  // 6. Read Asset Metadata
  // ------------------------------------------

  // Penting: select menggunakan satu string
  // literal agar inferensi TypeScript tidak rusak.

const {
  data: record,
  error: recordError,
} = await admin
  .from("assets")
  .select(
    "id, organization_id, image_path, serial_number, status, assigned_to, public_scan_enabled, public_show_assignee"
  )
  .eq("id", id)
  .eq("public_scan_enabled", true)
  .maybeSingle()
  .overrideTypes<AssetScanRecord, { merge: false }>();

if (recordError) {
  console.error(
    "Public asset metadata error:",
    recordError.code,
    recordError.message
  );

  throw new Error("Gagal membaca metadata aset.");
}

if (!record || record.public_scan_enabled !== true) {
  notFound();
}


  // ------------------------------------------
  // 7. Get Private Asset Photo
  // ------------------------------------------

  let assetPhotoUrl: string | null = null;

  const imagePath = record.image_path?.trim() ?? "";

  // Membatasi path ke folder foto milik aset
  // dan organisasi yang sesuai.
  const expectedPhotoPrefix =
    `${record.organization_id}/${record.id}/photos/`;

  const isValidPhotoPath =
    imagePath.length > expectedPhotoPrefix.length &&
    imagePath.startsWith(expectedPhotoPrefix);

  if (isValidPhotoPath) {
    const {
      data: signedPhoto,
      error: signedPhotoError,
    } = await admin.storage
      .from("asset-files")
      .createSignedUrl(imagePath, 300);

    if (signedPhotoError) {
      console.error(
        "Public asset photo error:",
        signedPhotoError.message
      );
    } else {
      assetPhotoUrl = signedPhoto?.signedUrl ?? null;
    }
  }

  // ------------------------------------------
  // 8. Get Assigned Employee (Opt-In Only)
  // ------------------------------------------

  let employeeName: string | null = null;

  const isAssigned =
    record.status === "assigned";

  const canShowAssignee =
    record.public_show_assignee === true &&
    isAssigned &&
    Boolean(record.assigned_to);

  if (canShowAssignee && record.assigned_to) {
    const {
      data: employee,
      error: employeeError,
    } = await admin
      .from("employees")
      .select("full_name")
      .eq("id", record.assigned_to)
      .eq("organization_id", record.organization_id)
      .maybeSingle()
      .overrideTypes<EmployeeScanRecord, { merge: false }>();

    if (employeeError) {
      console.error(
        "Public assignee lookup error:",
        employeeError.code
      );
    } else {
      employeeName =
        employee?.full_name?.trim() || null;
    }
  }

  const initials = getInitials(employeeName);

  // ------------------------------------------
  // 9. Render Public Asset Detail
  // ------------------------------------------

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f2f5fc",
        padding: "32px 16px",
        fontFamily: "Arial, sans-serif",
        color: "#12213a",
      }}
    >
      <div
        style={{
          maxWidth: 580,
          margin: "0 auto",
        }}
      >
        {/* Header */}
        <header
          style={{
            textAlign: "center",
            marginBottom: 24,
          }}
        >
          <div
            style={{
              color: "#4863f4",
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            AssetFlow
          </div>

          <p
            style={{
              color: "#74829a",
              fontSize: 13,
              marginTop: 8,
            }}
          >
            PT Saasten Technologies
          </p>
        </header>

        {/* Asset Card */}
        <article
          style={{
            background: "#ffffff",
            borderRadius: 24,
            padding: 24,
            boxShadow:
              "0 12px 36px rgba(30,50,90,0.08)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: "#edf1ff",
              color: "#4563ef",
              fontSize: 12,
              fontWeight: 700,
              borderRadius: 8,
              padding: "8px 12px",
              marginBottom: 18,
            }}
          >
            INFORMASI ASET
          </span>

          {/* Asset Photo */}
          <div
            style={{
              width: "100%",
              aspectRatio: "4 / 3",
              background: "#f3f6fb",
              borderRadius: 16,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {assetPhotoUrl ? (
              // Signed URL untuk private storage.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={assetPhotoUrl}
                alt={`Foto ${publicAsset.asset_name}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <div
                style={{
                  textAlign: "center",
                  color: "#8a98ad",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    fontSize: 40,
                    marginBottom: 12,
                  }}
                >
                  📦
                </div>

                <span>
                  Foto aset tidak tersedia
                </span>
              </div>
            )}
          </div>

          {/* Asset Identity */}
          <h1
            style={{
              fontSize: 25,
              lineHeight: 1.35,
              margin: "22px 0 8px",
            }}
          >
            {publicAsset.asset_name}
          </h1>

          <div
            style={{
              fontWeight: 700,
              color: "#4563ef",
              fontSize: 15,
            }}
          >
            {publicAsset.asset_tag}
          </div>

          {/* Status Badges */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              marginTop: 16,
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "7px 12px",
                borderRadius: 999,
                background: isAssigned
                  ? "#eaf0ff"
                  : "#e8f7ef",
                color: isAssigned
                  ? "#4165df"
                  : "#168454",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {formatValue(publicAsset.asset_status)}
            </span>

            <span
              style={{
                display: "inline-block",
                padding: "7px 12px",
                borderRadius: 999,
                background: "#f1f3f8",
                color: "#536179",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {formatValue(publicAsset.asset_condition)}
            </span>
          </div>

          {/* Asset Details */}
          <div style={{ marginTop: 24 }}>


{/* Asset Details */}
<div style={{ marginTop: 24 }}>
  <Detail
    label="Brand"
    value={publicAsset.brand}
  />

  <Detail
    label="Model"
    value={publicAsset.model}
  />

  <Detail
    label="Serial Number"
    value={record.serial_number}
  />

  <Detail
    label="Kondisi"
    value={publicAsset.asset_condition}
  />

  <Detail
    label="Status Aset"
    value={publicAsset.asset_status}
  />
</div>


            <Detail
              label="Kondisi"
              value={publicAsset.asset_condition}
            />

            <Detail
              label="Status Aset"
              value={publicAsset.asset_status}
            />
          </div>

          {/* Assignee Section */}
          <section
            style={{
              marginTop: 24,
              background: "#f6f8fc",
              borderRadius: 16,
              padding: 18,
            }}
          >
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#64748b",
                marginBottom: 14,
              }}
            >
              PENANGGUNG JAWAB ASET
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              {/* Employee Avatar */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: "#e5eaff",
                  color: "#455df1",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: 19,
                  flexShrink: 0,
                }}
              >
                {initials}
              </div>

              <div style={{ minWidth: 0 }}>
                <strong
                  style={{
                    fontSize: 15,
                    overflowWrap: "anywhere",
                  }}
                >
                  {employeeName ??
                    (isAssigned
                      ? "Informasi tidak dipublikasikan"
                      : "Belum ditugaskan")}
                </strong>

                <div
                  style={{
                    color: "#78869c",
                    fontSize: 12,
                    marginTop: 5,
                  }}
                >
                  {isAssigned
                    ? "Pemegang aset"
                    : "Tidak sedang ditugaskan"}
                </div>
              </div>
            </div>
          </section>

          {/* Footer Information */}
          <p
            style={{
              fontSize: 12,
              lineHeight: 1.7,
              color: "#8390a4",
              textAlign: "center",
              marginTop: 24,
            }}
          >
            Informasi identifikasi aset perusahaan.
            Jika ditemukan masalah pada perangkat,
            hubungi tim IT Saasten.
          </p>
        </article>

        <footer
          style={{
            textAlign: "center",
            color: "#94a3b8",
            fontSize: 12,
            marginTop: 24,
          }}
        >
          AssetFlow · Internal Asset Management
        </footer>
      </div>
    </main>
  );
}
