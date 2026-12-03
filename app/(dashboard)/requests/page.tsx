
import {
  Check,
  X,
  ClipboardList,
  Clock3,
  BadgeCheck,
  PackageCheck,
} from "lucide-react";

import {
  createRequestAction,
  fulfillRequestAction,
  reviewRequestAction,
} from "@/app/actions";

import {
  getAssets,
  getCategories,
  getEmployees,
  getRequests,
} from "@/lib/data";

import {
  canManage,
  formatDate,
  priorityTone,
} from "@/lib/utils";

import { requireTenantProfile } from "@/lib/auth";
import { TonePill } from "@/components/tone-pill";
import { RequestDecisionConfirm } from "@/components/request-decision-confirm";
import { RequestCreateDialog } from "@/components/request-create-dialog";
import { RequestFilters } from "@/components/request-filters";

type RequestsPageProps = {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
};

function getParam(
  value: string | string[] | undefined
): string {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return "";
}

const validStatuses = new Set([
  "submitted",
  "approved",
  "rejected",
  "fulfilled",
]);

const validPriorities = new Set([
  "low",
  "medium",
  "high",
  "critical",
]);

export default async function RequestsPage({
  searchParams,
}: RequestsPageProps) {
  const params = await searchParams;

  const profile = await requireTenantProfile();
  const manage = canManage(profile.role);

  const [
    rows,
    employees,
    categories,
    availableAssets,
  ] = await Promise.all([
    getRequests(),
    getEmployees(),
    getCategories(),
    getAssets("", "available"),
  ]);

  // ========================================
  // FILTER PARAMETERS
  // ========================================

  const searchQuery = getParam(params.q).trim();

  const requestedStatus = getParam(params.status);
  const requestedPriority = getParam(params.priority);

  const statusFilter = validStatuses.has(requestedStatus)
    ? requestedStatus
    : "all";

  const priorityFilter = validPriorities.has(requestedPriority)
    ? requestedPriority
    : "all";

  const keyword = searchQuery.toLowerCase();

  // ========================================
  // FILTER REQUEST DATA
  // ========================================

  const filteredRows = rows.filter((r) => {
    const searchableValues = [
      r.request_no,
      r.requester_name,
      r.requested_asset_name,
      r.justification,
      r.category_name,
    ];

    const matchesSearch =
      !keyword ||
      searchableValues.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword)
      );

    const matchesStatus =
      statusFilter === "all" ||
      r.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" ||
      r.priority === priorityFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority
    );
  });

  // ========================================
  // STATISTICS: ALL REQUESTS
  // ========================================

  const total = rows.length;

  const submitted = rows.filter(
    (r) => r.status === "submitted"
  ).length;

  const approved = rows.filter(
    (r) => r.status === "approved"
  ).length;

  const fulfilled = rows.filter(
    (r) => r.status === "fulfilled"
  ).length;

  return (
    <div className="request-workspace">
      {params.demoMutation && (
        <div className="banner info">
          Preview mode: perubahan tidak disimpan.
        </div>
      )}

      {/* ==================================
          PAGE HEADER
          ================================== */}

      <div className="request-workspace-header">
        <div>
          <span className="eyebrow">
            DEMAND MANAGEMENT
          </span>

          <h1>Permintaan Aset</h1>

          <p>
            Kelola pengajuan, persetujuan, dan
            pemenuhan kebutuhan aset karyawan
            dalam satu tempat.
          </p>
        </div>

        {/* CREATE REQUEST MODAL */}
        <RequestCreateDialog>
          <form
            id="assetflow-new-request-form"
            action={createRequestAction}
            className="request-create-form"
          >
            <div className="request-create-fields">
              {manage ? (
                <label className="request-field">
                  <span>Nama Pemohon</span>

                  <select
                    name="requester_id"
                    required
                  >
                    {employees.map((e) => (
                      <option
                        key={e.id}
                        value={e.id}
                      >
                        {e.full_name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <input
                    type="hidden"
                    name="requester_id"
                    value=""
                  />

                  <div className="request-field">
                    <span>Nama Pemohon</span>

                    <div className="request-readonly-field">
                      {profile.employee_name ??
                        "Employee account not linked"}
                    </div>
                  </div>
                </>
              )}

              <label className="request-field">
                <span>Kategori Aset</span>

                <select name="category_id">
                  <option value="">General</option>

                  {categories.map((c) => (
                    <option
                      key={c.id}
                      value={c.id}
                    >
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="request-field request-field-wide">
                <span>Nama / Spesifikasi Aset</span>

                <input
                  name="requested_asset_name"
                  placeholder="Contoh: Laptop Dell Latitude 16 GB RAM"
                  required
                />
              </label>

              <label className="request-field">
                <span>Prioritas</span>

                <select
                  name="priority"
                  defaultValue="medium"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </label>

              <label className="request-field">
                <span>Tanggal Dibutuhkan</span>

                <input
                  type="date"
                  name="needed_by"
                />
              </label>

              <label className="request-field request-field-wide">
                <span>Alasan / Justifikasi</span>

                <textarea
                  name="justification"
                  placeholder="Jelaskan alasan dan kebutuhan penggunaan aset..."
                  required
                  minLength={5}
                  maxLength={1000}
                />
              </label>
            </div>
          </form>
        </RequestCreateDialog>
      </div>

      {/* ==================================
          STATISTIC CARDS
          ================================== */}

      <div className="request-stat-grid">
        <div className="panel request-stat-card">
          <span className="request-stat-icon blue">
            <ClipboardList size={20} />
          </span>

          <div>
            <span>Total Permintaan</span>
            <strong>{total}</strong>
            <small>Seluruh permintaan aset</small>
          </div>
        </div>

        <div className="panel request-stat-card">
          <span className="request-stat-icon orange">
            <Clock3 size={20} />
          </span>

          <div>
            <span>Menunggu Review</span>
            <strong>{submitted}</strong>
            <small>Perlu keputusan IT</small>
          </div>
        </div>

        <div className="panel request-stat-card">
          <span className="request-stat-icon green">
            <BadgeCheck size={20} />
          </span>

          <div>
            <span>Disetujui</span>
            <strong>{approved}</strong>
            <small>Menunggu fulfillment</small>
          </div>
        </div>

        <div className="panel request-stat-card">
          <span className="request-stat-icon purple">
            <PackageCheck size={20} />
          </span>

          <div>
            <span>Terpenuhi</span>
            <strong>{fulfilled}</strong>
            <small>Permintaan selesai dipenuhi</small>
          </div>
        </div>
      </div>

      {/* ==================================
          REQUEST DIRECTORY
          ================================== */}

      <section className="panel request-list-panel">
        <div className="request-list-heading">
          <div>
            <span className="eyebrow">
              REQUEST DIRECTORY
            </span>

            <h2>Daftar Permintaan Aset</h2>

            <p>
              Pantau status dan proses seluruh
              permintaan aset perusahaan.
            </p>
          </div>

          <span className="request-total-chip">
            {total} Permintaan
          </span>
        </div>

        {/* ==================================
            SEARCH & FILTER
            ================================== */}

        <RequestFilters
          initialQuery={searchQuery}
          initialStatus={statusFilter}
          initialPriority={priorityFilter}
        />

        <div className="request-results-bar">
          <span>
            Menampilkan{" "}
            <strong>{filteredRows.length}</strong>
            {" "}dari{" "}
            <strong>{total}</strong>
            {" "}permintaan
          </span>
        </div>

        {/* ==================================
            REQUEST TABLE
            ================================== */}

        <div className="request-table-scroll">
          <table className="request-list-table">
            <thead>
              <tr>
                <th>REQUEST</th>
                <th>PEMOHON</th>
                <th>KEBUTUHAN</th>
                <th>PRIORITAS</th>
                <th>STATUS</th>
                <th>DIBUTUHKAN</th>
                <th>AKSI</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="request-number">
                      {r.request_no}
                    </div>

                    <small className="table-sub">
                      {r.category_name ?? "General"}
                    </small>
                  </td>

                  <td>
                    <span className="request-requester">
                      {r.requester_name}
                    </span>
                  </td>

                  <td>
                    <div className="request-need">
                      <strong>
                        {r.requested_asset_name}
                      </strong>

                      <small>
                        {r.justification}
                      </small>
                    </div>
                  </td>

                  <td>
                    <TonePill
                      label={r.priority}
                      tone={priorityTone(r.priority)}
                    />
                  </td>

              
<td>
  <TonePill
    label={r.status}
    tone={
      r.status === "approved" ||
      r.status === "fulfilled"
        ? "success"
        : r.status === "rejected"
          ? "danger"
          : r.status === "submitted"
            ? "warning"
            : "neutral"
    }
  />

  {r.status === "rejected" && (
    <div className="request-rejection-detail">
      <span className="request-rejection-detail-title">
        Alasan Penolakan
      </span>

      <p>
        {r.rejection_reason ||
          "Alasan belum tercatat (record lama)."}
      </p>

      {r.approver_name && (
        <small>
          Oleh: {r.approver_name}
        </small>
      )}

      {r.rejected_at && (
        <small>
          Tanggal: {formatDate(r.rejected_at)}
        </small>
      )}
    </div>
  )}
</td>


                  <td>
                    {r.needed_by
                      ? formatDate(r.needed_by)
                      : "—"}
                  </td>

                  {/* ACTIONS */}
                  <td>
                    {r.status === "submitted" && manage ? (
                      <div className="inline-actions">
                        {/* APPROVE */}
                        <form action={reviewRequestAction}>
                          <input
                            type="hidden"
                            name="request_id"
                            value={r.id}
                          />

                          <input
                            type="hidden"
                            name="decision"
                            value="approved"
                          />

                          <RequestDecisionConfirm
                            decision="approve"
                            requestNo={r.request_no}
                            requesterName={
                              r.requester_name ?? "Karyawan"
                            }
                            className="icon-button success-button"
                          >
                            <Check size={16} />
                          </RequestDecisionConfirm>
                        </form>

                        {/* REJECT */}
                        <form action={reviewRequestAction}>
                          <input
                            type="hidden"
                            name="request_id"
                            value={r.id}
                          />

                          <input
                            type="hidden"
                            name="decision"
                            value="rejected"
                          />

                          <RequestDecisionConfirm
                            decision="reject"
                            requestNo={r.request_no}
                            requesterName={
                              r.requester_name ?? "Karyawan"
                            }
                            className="icon-button danger-button"
                          >
                            <X size={16} />
                          </RequestDecisionConfirm>
                        </form>
                      </div>
                    ) : r.status === "approved" && manage ? (
                      /* FULFILL */
                      <form
                        action={fulfillRequestAction}
                        className="fulfill-form"
                      >
                        <input
                          type="hidden"
                          name="request_id"
                          value={r.id}
                        />

                        <select
                          name="asset_id"
                          defaultValue=""
                          required
                          aria-label={`Pilih aset untuk ${r.request_no}`}
                        >
                          <option
                            value=""
                            disabled
                          >
                            Pilih aset
                          </option>

                          {availableAssets.map((a) => (
                            <option
                              key={a.id}
                              value={a.id}
                            >
                              {a.asset_tag} — {a.name}
                            </option>
                          ))}
                        </select>

                        <button
                          type="submit"
                          className="button button-secondary"
                          disabled={
                            availableAssets.length === 0
                          }
                        >
                          Fulfill
                        </button>
                      </form>
                    ) : (
                      <span className="table-sub">
                        {r.fulfilled_asset_tag ??
                          r.approver_name ??
                          "Reviewed"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {/* EMPTY FILTER RESULT */}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="request-empty">
                      <ClipboardList size={28} />

                      <h3>
                        {total === 0
                          ? "Belum ada permintaan aset"
                          : "Tidak ada permintaan yang sesuai"}
                      </h3>

                      <p>
                        {total === 0
                          ? "Gunakan tombol Buat Permintaan untuk mengajukan kebutuhan aset."
                          : "Coba ubah kata kunci atau reset filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
