
"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Archive,
  ChevronDown,
  FilterX,
  Plus,
  Search,
  Pencil,
  UsersRound,
  X,
  Mail,
  Building2,
  BriefcaseBusiness,
  Hash,
  CheckCircle2,
} from "lucide-react";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  createEmployeeAction,
  updateEmployeeAction,
  archiveEmployeesAction,
  setEmployeeActiveAction,
} from "@/app/actions";

import { ConfirmSubmit } from "@/components/confirm-submit";
import { EmployeePhotoPicker } from "@/components/employee-photo-picker";
import type { Employee } from "@/lib/types";

type EmployeeRow = Employee & {
  asset_count: number;
};

type EmployeeDialog = "new" | EmployeeRow | null;
type EmployeeStatus = "true" | "false";

export function EmployeeDirectory({
  employees,
}: {
  employees: EmployeeRow[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const notificationQuery = searchParams.toString();
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("name-asc");

  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<EmployeeDialog>(null);
  const [mounted, setMounted] = useState(false);

  const [nextStatus, setNextStatus] =
    useState<EmployeeStatus>("true");

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);


useEffect(() => {
  setMounted(true);

  const params = new URLSearchParams(notificationQuery);

  const result = params.get("employeeStatus");
  const statusError = params.get("statusError");
  const error = params.get("error");

  const updated = params.get("updated");
  const created = params.get("created");
  const archived = params.get("archived");

  let message = "";
  let type: "success" | "error" = "success";

  if (result === "activated") {
    message = "Karyawan berhasil diaktifkan kembali.";
  } else if (result === "deactivated") {
    message = "Karyawan berhasil dinonaktifkan.";
  } else if (statusError || error) {
    type = "error";

    if (error === "archive-blocked") {
      message = "Karyawan tidak dapat dinonaktifkan.";
    } else {
      message = "Terjadi kesalahan. Silakan coba kembali.";
    }
  } else if (updated === "1") {
    message = "Data karyawan berhasil diperbarui.";
  } else if (created === "1") {
    message = "Karyawan berhasil ditambahkan.";
  } else if (archived) {
    message = "Karyawan berhasil dinonaktifkan.";
  }

  if (!message) {
    setNotice(null);
    return;
  }

  setNotice({ type, text: message });

  const timeout = window.setTimeout(() => {
    setNotice(null);

    const url = new URL(window.location.href);

    [
      "employeeStatus",
      "statusError",
      "error",
      "updated",
      "created",
      "archived",
      "photoFailed",
    ].forEach((key) => url.searchParams.delete(key));

    router.replace(
      url.pathname + url.search + url.hash,
      { scroll: false }
    );
  }, type === "error" ? 6000 : 4000);

  return () => window.clearTimeout(timeout);
}, [notificationQuery, router]);


  useEffect(() => {
    if (!dialog) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDialog(null);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [dialog]);

  const departments = useMemo(() => {
    return [
      ...new Set(
        employees
          .map((e) => e.department)
          .filter((value): value is string => Boolean(value))
      ),
    ].sort();
  }, [employees]);

  const activeCount = employees.filter((e) => e.active).length;

  const inactiveCount = employees.length - activeCount;

  const assignedCount = employees.filter(
    (e) => e.asset_count > 0
  ).length;

  const rows = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return employees
      .filter((employee) => {
        const matchDepartment =
          dept === "all" || employee.department === dept;

        const matchStatus =
          status === "all" ||
          (status === "active" && employee.active) ||
          (status === "inactive" && !employee.active);

        const searchable = [
          employee.full_name,
          employee.employee_code,
          employee.email,
          employee.department,
          employee.title,
        ];

        const matchSearch =
          !keyword ||
          searchable.some((value) =>
            value?.toLowerCase().includes(keyword)
          );

        return matchDepartment && matchStatus && matchSearch;
      })
      .sort((a, b) => {
        if (sort === "name-desc") {
          return b.full_name.localeCompare(a.full_name);
        }

        if (sort === "code") {
          return a.employee_code.localeCompare(b.employee_code);
        }

        if (sort === "assets") {
          return b.asset_count - a.asset_count;
        }

        return a.full_name.localeCompare(b.full_name);
      });
  }, [employees, search, dept, status, sort]);

  const selectable = rows
    .filter((employee) => employee.active)
    .map((employee) => employee.id);

  const allSelected =
    selectable.length > 0 &&
    selectable.every((id) => selected.includes(id));

  const editing =
    dialog && dialog !== "new" ? dialog : null;

  const currentStatus: EmployeeStatus = editing?.active
    ? "true"
    : "false";

  const statusChanged =
    editing !== null && nextStatus !== currentStatus;

  function resetFilters() {
    setSearch("");
    setDept("all");
    setStatus("all");
    setSort("name-asc");
    setSelected([]);
  }

  function openEdit(employee: EmployeeRow) {
    setNextStatus(employee.active ? "true" : "false");
    setDialog(employee);
  }

  function openCreate() {
    setNextStatus("true");
    setDialog("new");
  }

  function toggleSelected(id: string, checked: boolean) {
    setSelected((previous) =>
      checked
        ? [...new Set([...previous, id])]
        : previous.filter((value) => value !== id)
    );
  }

  return (
    <div className="employees-workspace">
      
{notice && (
  <div
    role={notice.type === "error" ? "alert" : "status"}
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
      padding: "13px 16px",
      marginBottom: 20,
      borderRadius: 12,
      border: notice.type === "success"
        ? "1px solid rgba(16,185,129,.3)"
        : "1px solid rgba(239,68,68,.3)",
      background: notice.type === "success"
        ? "rgba(16,185,129,.12)"
        : "rgba(239,68,68,.12)",
      color: notice.type === "success"
        ? "#34d399"
        : "#f87171",
    }}
  >
    <span>{notice.text}</span>

    <button
      type="button"
      aria-label="Tutup notifikasi"
      onClick={() => {
        setNotice(null);

        const url = new URL(window.location.href);

        [
          "employeeStatus",
          "statusError",
          "error",
          "updated",
          "created",
          "archived",
          "photoFailed",
        ].forEach((key) => url.searchParams.delete(key));

        router.replace(
          url.pathname + url.search + url.hash,
          { scroll: false }
        );
      }}
      style={{
        background: "transparent",
        border: "none",
        color: "inherit",
        cursor: "pointer",
      }}
    >
      <X size={17} />
    </button>
  </div>
)}


      {/* SUMMARY */}
      <div className="employee-summary-grid">
        <div className="employee-summary-card">
          <div className="employee-summary-icon">
            <UsersRound size={18} />
          </div>
          <div>
            <span>Total karyawan</span>
            <strong>{employees.length}</strong>
            <small>Terdaftar di sistem</small>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="employee-summary-icon success">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <span>Karyawan aktif</span>
            <strong>{activeCount}</strong>
            <small>{inactiveCount} karyawan nonaktif</small>
          </div>
        </div>

        <div className="employee-summary-card">
          <div className="employee-summary-icon violet">
            <BriefcaseBusiness size={18} />
          </div>
          <div>
            <span>Memegang aset</span>
            <strong>{assignedCount}</strong>
            <small>Memiliki aset yang ditugaskan</small>
          </div>
        </div>
      </div>

      {/* DIRECTORY */}
      <section className="panel employee-directory-panel">
        <div className="employee-directory-heading">
          <div>
            <span className="eyebrow">Employee directory</span>
            <h2>Direktori Karyawan</h2>
            <p>
              Kelola informasi, status, dan penanggung jawab
              aset kantor.
            </p>
          </div>

          <button
            type="button"
            className="button button-primary"
            onClick={openCreate}
          >
            <Plus size={17} />
            Tambah karyawan
          </button>
        </div>

        {/* FILTER */}
        <div className="employee-filter-bar">
          <label className="employee-search-field">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setSelected([]);
              }}
              placeholder="Cari nama, kode, email, atau jabatan..."
              aria-label="Cari karyawan"
            />
          </label>

          <label className="employee-select">
            <span>Departemen</span>
            <select
              value={dept}
              aria-label="Filter departemen"
              onChange={(event) => {
                setDept(event.target.value);
                setSelected([]);
              }}
            >
              <option value="all">Semua departemen</option>
              {departments.map((department) => (
                <option
                  key={department}
                  value={department}
                >
                  {department}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>

          <label className="employee-select">
            <span>Status</span>
            <select
              value={status}
              aria-label="Filter status"
              onChange={(event) => {
                setStatus(event.target.value);
                setSelected([]);
              }}
            >
              <option value="all">Semua status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Nonaktif</option>
            </select>
            <ChevronDown size={14} />
          </label>

          <label className="employee-select">
            <span>Urutkan</span>
            <select
              value={sort}
              aria-label="Urutkan karyawan"
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="name-asc">Nama A–Z</option>
              <option value="name-desc">Nama Z–A</option>
              <option value="code">Kode karyawan</option>
              <option value="assets">Aset terbanyak</option>
            </select>
            <ChevronDown size={14} />
          </label>

          <button
            type="button"
            className="employee-reset-button"
            onClick={resetFilters}
            title="Reset filter"
            aria-label="Reset filter"
          >
            <FilterX size={18} />
          </button>
        </div>

        {/* BULK ACTION */}
        <div className="employee-table-toolbar">
          <span>
            <b>{rows.length}</b> dari {employees.length} karyawan
          </span>

          <div className="employee-bulk-control">
            <span>{selected.length} dipilih</span>

            <form
              id="employee-bulk-form"
              action={archiveEmployeesAction}
            >
              <ConfirmSubmit
                disabled={!selected.length}
                className="button button-secondary danger-outline"
                message={`Nonaktifkan ${selected.length} karyawan? Histori aset tetap disimpan.`}
              >
                <Archive size={15} />
                Nonaktifkan pilihan
              </ConfirmSubmit>
            </form>
          </div>
        </div>

        {/* TABLE */}
        <div className="employee-table-scroll">
          <table className="employee-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Pilih semua karyawan aktif"
                    checked={allSelected}
                    onChange={(event) => {
                      setSelected(
                        event.target.checked
                          ? [
                              ...new Set([
                                ...selected,
                                ...selectable,
                              ]),
                            ]
                          : selected.filter(
                              (id) => !selectable.includes(id)
                            )
                      );
                    }}
                  />
                </th>
                <th>KARYAWAN</th>
                <th>KODE</th>
                <th>DEPARTEMEN</th>
                <th>JABATAN</th>
                <th>ASET</th>
                <th>STATUS</th>
                <th>AKSI</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((employee) => (
                <tr key={employee.id}>
                  <td>
                    <input
                      type="checkbox"
                      form="employee-bulk-form"
                      name="employee_ids"
                      value={employee.id}
                      checked={
                        selected.includes(employee.id) &&
                        employee.active
                      }
                      disabled={!employee.active}
                      aria-label={`Pilih ${employee.full_name}`}
                      onChange={(event) =>
                        toggleSelected(
                          employee.id,
                          event.target.checked
                        )
                      }
                    />
                  </td>

                  <td>
                    <div className="employee-person">
                      <span className="employee-avatar">
                        {employee.photo_path ? (
                          <img
                            src={`/api/employees/${employee.id}/photo`}
                            alt={`Foto ${employee.full_name}`}
                            loading="lazy"
                          />
                        ) : (
                          employee.full_name
                            .split(/\s+/)
                            .map((name) => name[0])
                            .slice(0, 2)
                            .join("")
                        )}
                      </span>

                      <div>
                        <strong>{employee.full_name}</strong>
                        <small>{employee.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="employee-code">
                      {employee.employee_code}
                    </span>
                  </td>

                  <td>{employee.department ?? "—"}</td>
                  <td>{employee.title ?? "—"}</td>

                  <td>
                    <span className="count-chip">
                      {employee.asset_count}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`employee-status ${
                        employee.active
                          ? "is-active"
                          : "is-archived"
                      }`}
                    >
                      {employee.active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>

                  <td>
                    <div
                      className="inline-actions"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        className="employee-edit-button"
                        onClick={() => openEdit(employee)}
                      >
                        <Pencil size={15} />
                        Edit
                      </button>

                      <form action={setEmployeeActiveAction}>
                        <input
                          type="hidden"
                          name="employee_id"
                          value={employee.id}
                        />

                        <input
                          type="hidden"
                          name="next_active"
                          value={
                            employee.active ? "false" : "true"
                          }
                        />

                        <ConfirmSubmit
                          className={
                            employee.active
                              ? "button button-secondary danger-outline"
                              : "button button-primary"
                          }
                          message={
                            employee.active
                              ? `Nonaktifkan ${employee.full_name}? Pastikan seluruh aset sudah dikembalikan dan akun login terkait sudah ditangani.`
                              : `Aktifkan kembali ${employee.full_name}?`
                          }
                        >
                          {employee.active ? (
                            <>
                              <Archive size={15} />
                              Nonaktifkan
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={15} />
                              Aktifkan
                            </>
                          )}
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rows.length === 0 && (
            <div className="employee-no-results">
              <UsersRound size={30} />
              <h3>Data tidak ditemukan</h3>
              <p>Coba ubah pencarian atau reset filter.</p>

              <button
                type="button"
                onClick={resetFilters}
                className="button button-secondary"
              >
                Reset filter
              </button>
            </div>
          )}
        </div>

        <div className="employee-directory-foot">
          Status Nonaktif tidak menghapus identitas karyawan,
          foto, atau histori serah terima aset.
        </div>
      </section>

      {/* CREATE / EDIT MODAL */}
      {dialog &&
        mounted &&
        createPortal(
          <div
            className="employee-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDialog(null);
              }
            }}
          >
            <section
              key={editing?.id ?? "new"}
              className="employee-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="employee-dialog-title"
            >
              <div className="employee-modal-head">
                <div className="employee-modal-icon">
                  <UsersRound size={21} />
                </div>

                <div>
                  <span className="eyebrow">
                    Employee master
                  </span>

                  <h2 id="employee-dialog-title">
                    {editing
                      ? "Edit karyawan"
                      : "Tambah karyawan"}
                  </h2>

                  <p>
                    {editing
                      ? "Perbarui data tanpa menghapus histori aset."
                      : "Daftarkan karyawan pengguna aset kantor."}
                  </p>
                </div>

                <button
                  type="button"
                  className="employee-modal-close"
                  aria-label="Tutup modal"
                  onClick={() => setDialog(null)}
                >
                  <X size={19} />
                </button>
              </div>

              {/* MAIN DATA FORM */}
              <form
                action={
                  editing
                    ? updateEmployeeAction
                    : createEmployeeAction
                }
                className="employee-modal-form"
              >
                {editing && (
                  <input
                    type="hidden"
                    name="employee_id"
                    value={editing.id}
                  />
                )}

                <EmployeePhotoPicker
                  employeeId={editing?.id}
                  hasPhoto={Boolean(editing?.photo_path)}
                />

                <div className="employee-modal-fields">
                  <label>
                    <span>
                      <Hash size={14} />
                      Kode karyawan <em>*</em>
                    </span>
                    <input
                      name="employee_code"
                      minLength={2}
                      maxLength={40}
                      required
                      defaultValue={
                        editing?.employee_code ?? ""
                      }
                      placeholder="EMP-001"
                    />
                  </label>

                  <label>
                    <span>
                      <UsersRound size={14} />
                      Nama lengkap <em>*</em>
                    </span>
                    <input
                      name="full_name"
                      required
                      minLength={2}
                      defaultValue={
                        editing?.full_name ?? ""
                      }
                      placeholder="Nama karyawan"
                    />
                  </label>

                  <label className="full">
                    <span>
                      <Mail size={14} />
                      Email <em>*</em>
                    </span>
                    <input
                      type="email"
                      name="email"
                      required
                      defaultValue={editing?.email ?? ""}
                      placeholder="nama@perusahaan.co.id"
                    />
                  </label>

                  <label>
                    <span>
                      <Building2 size={14} />
                      Departemen
                    </span>
                    <input
                      name="department"
                      defaultValue={
                        editing?.department ?? ""
                      }
                      placeholder="IT, Finance, HR..."
                    />
                  </label>

                  <label>
                    <span>
                      <BriefcaseBusiness size={14} />
                      Jabatan
                    </span>
                    <input
                      name="title"
                      defaultValue={editing?.title ?? ""}
                      placeholder="IT Support"
                    />
                  </label>
                </div>

                <div className="employee-modal-actions">
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => setDialog(null)}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="button button-primary"
                  >
                    {editing
                      ? "Simpan perubahan"
                      : "Tambah karyawan"}
                  </button>
                </div>
              </form>

              {/* EMPLOYEE STATUS FORM - SEPARATE */}
              {editing && (
                <div
                  style={{
                    margin: "0 28px 28px",
                    padding: 18,
                    border:
                      "1px solid rgba(148,163,184,.24)",
                    borderRadius: 14,
                    background: "rgba(148,163,184,.06)",
                  }}
                >
                  <div style={{ marginBottom: 14 }}>
                    <strong>Status Karyawan</strong>
                    <p
                      style={{
                        marginTop: 6,
                        fontSize: 13,
                        opacity: 0.75,
                        lineHeight: 1.6,
                      }}
                    >
                      Atur status tanpa menghapus data
                      dan riwayat penggunaan aset.
                    </p>
                  </div>

                  <form action={setEmployeeActiveAction}>
                    <input
                      type="hidden"
                      name="employee_id"
                      value={editing.id}
                    />

                    <label
                      style={{
                        display: "block",
                        marginBottom: 12,
                      }}
                    >
                      <span
                        style={{
                          display: "block",
                          fontSize: 13,
                          marginBottom: 8,
                          fontWeight: 600,
                        }}
                      >
                        Pilih Status
                      </span>

                      <select
                        name="next_active"
                        value={nextStatus}
                        onChange={(event) =>
                          setNextStatus(
                            event.target
                              .value as EmployeeStatus
                          )
                        }
                        style={{
                          width: "100%",
                          minHeight: 46,
                          padding: "10px 14px",
                          borderRadius: 12,
                          border:
                            "1px solid rgba(148,163,184,.3)",
                          background: "transparent",
                          color: "inherit",
                          font: "inherit",
                        }}
                      >
                        <option
                          value="true"
                          style={{
                            color: "#102036",
                            background: "#ffffff",
                          }}
                        >
                          Aktif
                        </option>

                        <option
                          value="false"
                          style={{
                            color: "#102036",
                            background: "#ffffff",
                          }}
                        >
                          Nonaktif
                        </option>
                      </select>
                    </label>

                    {nextStatus === "false" && (
                      <p
                        style={{
                          fontSize: 12,
                          lineHeight: 1.6,
                          marginBottom: 12,
                          color: "#fbbf24",
                        }}
                      >
                        Penonaktifan dapat ditolak
                        jika karyawan masih memegang aset
                        atau terhubung dengan akun aktif.
                      </p>
                    )}

                    <ConfirmSubmit
                      disabled={!statusChanged}
                      className={
                        nextStatus === "true"
                          ? "button button-primary"
                          : "button button-secondary danger-outline"
                      }
                      message={
                        nextStatus === "true"
                          ? `Aktifkan kembali ${editing.full_name}?`
                          : `Nonaktifkan ${editing.full_name}?`
                      }
                    >
                      {nextStatus === "true" ? (
                        <>
                          <CheckCircle2 size={15} />
                          Aktifkan Kembali
                        </>
                      ) : (
                        <>
                          <Archive size={15} />
                          Nonaktifkan Karyawan
                        </>
                      )}
                    </ConfirmSubmit>
                  </form>
                </div>
              )}
            </section>
          </div>,
          document.body
        )}
    </div>
  );
}
