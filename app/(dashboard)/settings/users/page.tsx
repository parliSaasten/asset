
import Link from "next/link";

import {
  Building2,
  Database,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";

import { UserAccessEditor } from "@/components/user-access-editor";
import { inviteUserAction } from "@/app/actions";
import { getEmployees, getProfiles } from "@/lib/data";
import { requireSuperAdmin } from "@/lib/auth";
import { roleLabel } from "@/lib/utils";

type SearchParams = Record<
  string,
  string | string[] | undefined
>;

type UserRole = "super_admin" | "asset_admin" | "viewer";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const admin = await requireSuperAdmin();
  const params = await searchParams;

  const [profiles, employees] = await Promise.all([
    getProfiles(),
    getEmployees(),
  ]);

  return (
    <>
      {params.accessUpdated && (
        <div className="banner success">
          Hak akses user berhasil diperbarui.
        </div>
      )}

      {params.invited && (
        <div className="banner success">
          Invitation terkirim.
        </div>
      )}

      {params.demoMutation && (
        <div className="banner info">
          Preview mode: perubahan tidak disimpan.
        </div>
      )}

      <div className="page-heading">
        <div>
          <span className="eyebrow">Pengaturan</span>
          <h1>Pengguna & Hak Akses</h1>
          <p>
            Kelola akun IT Admin dan karyawan perusahaan.
          </p>
        </div>
      </div>

      <div className="settings-tabs">
        <Link href="/settings/organization">
          <Building2 />
          Organization
        </Link>

        <Link
          className="active"
          href="/settings/users"
        >
          <Users />
          Users
        </Link>

        <Link href="/settings/data">
          <Database />
          Data
        </Link>
      </div>

      <section className="employees-layout">
        {/* DAFTAR PENGGUNA */}
        <div className="panel table-panel">
          <div className="panel-head padded">
            <div>
              <h3>Application users</h3>
              <p>Akses berdasarkan peran staf internal</p>
            </div>
          </div>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Employee link</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {profiles.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="person-cell">
                        <div className="avatar">
                          {p.full_name?.charAt(0) || "U"}
                        </div>

                        <b>{p.full_name}</b>
                      </div>
                    </td>

                    <td>
                      <span className="role-chip">
                        <ShieldCheck size={14} />
                        {roleLabel(p.role)}
                      </span>
                    </td>

                    <td>
                      {p.department ?? "—"}
                    </td>

                    <td>
                      {p.employee_name ?? "—"}
                    </td>

                    <td>
                      <span
                        className={`status-pill ${
                          p.active ? "success" : "neutral"
                        }`}
                      >
                        {p.active ? "Active" : "Disabled"}
                      </span>
                    </td>

                    <td>
                      <UserAccessEditor
                        user={{
                          id: p.id,
                          full_name: p.full_name,
                          role: p.role as UserRole,
                          active: p.active,
                          employee_id: p.employee_id ?? null,
                        }}
                        employees={employees.map((e) => ({
                          id: e.id,
                          employee_code: e.employee_code,
                          full_name: e.full_name,
                          active: e.active,
                        }))}
                        currentUserId={admin.id}
                      />
                    </td>
                  </tr>
                ))}

                {profiles.length === 0 && (
                  <tr>
                    <td colSpan={6}>
                      Belum ada pengguna terdaftar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* FORM UNDANG PENGGUNA */}
        <aside className="panel side-form">
          <div className="panel-head">
            <div>
              <h3>Undang pengguna</h3>
              <p>Undangan untuk anggota tim kantor.</p>
            </div>
          </div>

          <form
            action={inviteUserAction}
            className="compact-form"
          >
            <label>
              Full name
              <input
                name="full_name"
                required
              />
            </label>

            <label>
              Email
              <input
                name="email"
                type="email"
                required
              />
            </label>

            <label>
              Department
              <input name="department" />
            </label>

            <label>
              Employee link

              <select
                name="employee_id"
                defaultValue=""
              >
                <option value="">
                  Tidak terhubung
                </option>

                {employees
                  .filter((e) => e.active)
                  .map((e) => (
                    <option
                      key={e.id}
                      value={e.id}
                    >
                      {e.employee_code} — {e.full_name}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              Role

              <select
                name="role"
                defaultValue="viewer"
              >
                <option value="viewer">
                  Employee / Viewer
                </option>

                <option value="asset_admin">
                  IT Asset Admin
                </option>

                <option value="super_admin">
                  Super Admin
                </option>
              </select>
            </label>

            <button
              type="submit"
              className="button button-primary"
            >
              <Plus size={16} />
              Send invitation
            </button>
          </form>

          <div className="admin-note">
            Service Role Key hanya digunakan di server.
            Jangan mengeksposnya sebagai NEXT_PUBLIC_*.
          </div>
        </aside>
      </section>
    </>
  );
}
