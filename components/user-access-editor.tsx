
"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  Check,
  ShieldCheck,
  UserRoundCog,
  X,
} from "lucide-react";

import { updateUserAccessAction } from "@/app/actions";
import styles from "./user-access-editor.module.css";

type UserRole =
  | "super_admin"
  | "asset_admin"
  | "viewer";

type UserRecord = {
  id: string;
  full_name: string;
  role: UserRole;
  active: boolean;
  employee_id: string | null;
};

type EmployeeRecord = {
  id: string;
  employee_code: string;
  full_name: string;
  active: boolean;
};

type Props = {
  user: UserRecord;
  employees: EmployeeRecord[];
  currentUserId: string;
};

function SaveButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={styles.saveButton}
    >
      <Check size={17} />
      {pending ? "Menyimpan..." : "Ya, Simpan"}
    </button>
  );
}

function roleName(role: UserRole) {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "asset_admin":
      return "IT Asset Admin";
    default:
      return "Employee / Viewer";
  }
}

export function UserAccessEditor({
  user,
  employees,
  currentUserId,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [role, setRole] = useState<UserRole>(
    user.role
  );

  const [employeeId, setEmployeeId] = useState(
    user.employee_id ?? ""
  );

  const [active, setActive] = useState(
    user.active ? "true" : "false"
  );

  const [review, setReview] = useState(false);

  const isSelf = user.id === currentUserId;

  const selectedEmployee = employees.find(
    (employee) => employee.id === employeeId
  );

  function openDialog() {
    setRole(user.role);
    setEmployeeId(user.employee_id ?? "");
    setActive(user.active ? "true" : "false");
    setReview(false);

    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
    setReview(false);
  }

  useEffect(() => {
    function handleComplete() {
      if (dialogRef.current?.open) {
        dialogRef.current.close();
        setReview(false);
      }
    }
    window.addEventListener("assetflow:action-complete", handleComplete);
    return () =>
      window.removeEventListener("assetflow:action-complete", handleComplete);
  }, []);

  return (
    <>
      <button
        type="button"
        className={styles.editButton}
        onClick={openDialog}
        disabled={isSelf}
        title={
          isSelf
            ? "Perubahan akun sendiri tidak diizinkan"
            : "Edit pengguna"
        }
      >
        <UserRoundCog size={16} />
        <span>Edit</span>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby={`edit-user-${user.id}`}
        onClose={() => setReview(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
      >
        <div className={styles.content}>
          <div className={styles.topBar}>
            <div className={styles.headerIcon}>
              <UserRoundCog size={26} />
            </div>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeDialog}
              aria-label="Tutup modal"
            >
              <X size={20} />
            </button>
          </div>

          <div className={styles.heading}>
            <span className={styles.eyebrow}>
              USER MANAGEMENT
            </span>

            <h2 id={`edit-user-${user.id}`}>
              Edit Pengguna
            </h2>

            <p>
              Kelola hak akses dan hubungan akun dengan
              data karyawan perusahaan.
            </p>
          </div>

          <div className={styles.userCard}>
            <div className={styles.avatar}>
              {user.full_name?.charAt(0)?.toUpperCase() ||
                "U"}
            </div>

            <div className={styles.userInfo}>
              <span>AKUN PENGGUNA</span>
              <strong>{user.full_name}</strong>
              <small>{roleName(user.role)}</small>
            </div>
          </div>

          <form
            action={updateUserAccessAction}
            className={styles.form}
          >
            <input
              type="hidden"
              name="profile_id"
              value={user.id}
            />

            <div className={styles.field}>
              <label htmlFor={`role-${user.id}`}>
                Role Pengguna
              </label>

              <select
                id={`role-${user.id}`}
                name="role"
                value={role}
                onChange={(event) => {
                  setRole(
                    event.target.value as UserRole
                  );
                  setReview(false);
                }}
                className={styles.select}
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

              <small>
                Menentukan hak akses pengguna di AssetFlow.
              </small>
            </div>

            <div className={styles.field}>
              <label htmlFor={`employee-${user.id}`}>
                Employee Link
              </label>

              <select
                id={`employee-${user.id}`}
                name="employee_id"
                value={employeeId}
                onChange={(event) => {
                  setEmployeeId(event.target.value);
                  setReview(false);
                }}
                className={styles.select}
              >
                <option value="">
                  Tidak terhubung
                </option>

                {employees
                  .filter(
                    (employee) =>
                      employee.active ||
                      employee.id === user.employee_id
                  )
                  .map((employee) => (
                    <option
                      key={employee.id}
                      value={employee.id}
                    >
                      {employee.employee_code} —{" "}
                      {employee.full_name}
                      {!employee.active
                        ? " (Nonaktif)"
                        : ""}
                    </option>
                  ))}
              </select>

              <small>
                Hubungkan akun dengan data master karyawan
                yang sesuai.
              </small>
            </div>

            <div className={styles.field}>
              <label htmlFor={`active-${user.id}`}>
                Status Akun
              </label>

              <select
                id={`active-${user.id}`}
                name="active"
                value={active}
                onChange={(event) => {
                  setActive(event.target.value);
                  setReview(false);
                }}
                className={styles.select}
              >
                <option value="true">
                  Active
                </option>

                <option value="false">
                  Inactive
                </option>
              </select>

              <small>
                Atur status akun pengguna, bukan status
                karyawan pada master data.
              </small>
            </div>

            {review && (
              <div className={styles.reviewBox}>
                <div className={styles.reviewHeading}>
                  <ShieldCheck size={19} />
                  <strong>Konfirmasi Perubahan</strong>
                </div>

                <p>
                  Periksa kembali perubahan berikut sebelum
                  menyimpan.
                </p>

                <div className={styles.reviewRow}>
                  <span>Role</span>
                  <strong>{roleName(role)}</strong>
                </div>

                <div className={styles.reviewRow}>
                  <span>Employee Link</span>
                  <strong>
                    {selectedEmployee
                      ? `${selectedEmployee.employee_code} — ${selectedEmployee.full_name}`
                      : "Tidak terhubung"}
                  </strong>
                </div>

                <div className={styles.reviewRow}>
                  <span>Status</span>
                  <strong>
                    {active === "true"
                      ? "Active"
                      : "Inactive"}
                  </strong>
                </div>
              </div>
            )}

            <div className={styles.actions}>
              <button
                type="button"
                onClick={closeDialog}
                className={styles.cancelButton}
              >
                Batal
              </button>

              {review ? (
                <SaveButton />
              ) : (
                <button
                  type="button"
                  className={styles.reviewButton}
                  onClick={() => setReview(true)}
                >
                  Tinjau Perubahan
                </button>
              )}
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
