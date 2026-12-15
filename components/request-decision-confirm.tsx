
"use client";

import {
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import {
  CheckCircle2,
  XCircle,
  X,
  MessageSquareText,
} from "lucide-react";
import { useActionToast } from "@/components/action-toast";

type Props = {
  decision: "approve" | "reject";
  requestNo: string;
  requesterName: string;
  className?: string;
  disabled?: boolean;
  children: ReactNode;
};

export function RequestDecisionConfirm({
  decision,
  requestNo,
  requesterName,
  className,
  disabled,
  children,
}: Props) {
  const { notify } = useActionToast();
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const formRef =
    useRef<HTMLFormElement | null>(null);

  const reasonRef =
    useRef<HTMLTextAreaElement>(null);

  const [reason, setReason] = useState("");
  const [errorMessage, setErrorMessage] =
    useState("");

  const isApprove = decision === "approve";

  function openDialog(
    event: MouseEvent<HTMLButtonElement>
  ) {
    const form = event.currentTarget.form;

    if (!form) return;

    formRef.current = form;

    setReason("");
    setErrorMessage("");

    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function confirmAction() {
    const form = formRef.current;

    if (!form) return;

    // Validasi alasan sebelum reject.
    if (!isApprove) {
      const cleanReason = reason.trim();

      if (cleanReason.length < 10) {
        const msg = "Alasan penolakan wajib minimal 10 karakter.";
        setErrorMessage(msg);
        notify({
          type: "warning",
          title: "Alasan Belum Lengkap",
          message: msg,
        });

        reasonRef.current?.focus();
        return;
      }

      if (cleanReason.length > 1000) {
        const msg = "Alasan penolakan maksimal 1000 karakter.";
        setErrorMessage(msg);
        notify({
          type: "warning",
          title: "Alasan Terlalu Panjang",
          message: msg,
        });

        reasonRef.current?.focus();
        return;
      }
    }

    // Jalankan validasi HTML form.
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    // Tetap menggunakan Server Action
    // pada form induk yang sudah ada.
    form.requestSubmit();

    closeDialog();
  }

  return (
    <>
      {/* TRIGGER BUTTON */}
      <button
        type="button"
        className={className}
        disabled={disabled}
        onClick={openDialog}
        title={isApprove ? "Approve" : "Reject"}
        aria-label={
          isApprove
            ? `Setujui ${requestNo}`
            : `Tolak ${requestNo}`
        }
      >
        {children}
      </button>

      {/* CONFIRMATION MODAL */}
      <dialog
        ref={dialogRef}
        className={`request-confirm-dialog ${
          isApprove
            ? "request-confirm-approve"
            : "request-confirm-reject"
        }`}
        aria-label="Konfirmasi permintaan aset"
        onClose={() => {
          setErrorMessage("");
        }}
        onClick={(event) => {
          if (
            event.target === event.currentTarget
          ) {
            closeDialog();
          }
        }}
      >
        <div className="request-confirm-inner">
          {/* CLOSE BUTTON */}
          <button
            type="button"
            className="request-confirm-close"
            aria-label="Tutup dialog"
            onClick={closeDialog}
          >
            <X size={18} />
          </button>

          {/* STATUS ICON */}
          <div className="request-confirm-icon">
            {isApprove ? (
              <CheckCircle2 size={26} />
            ) : (
              <XCircle size={26} />
            )}
          </div>

          {/* HEADING */}
          <span className="request-confirm-eyebrow">
            KONFIRMASI TINDAKAN
          </span>

          <h2>
            {isApprove
              ? "Setujui Permintaan Aset?"
              : "Tolak Permintaan Aset?"}
          </h2>

          <p className="request-confirm-description">
            {isApprove
              ? "Pastikan kebutuhan karyawan sudah diperiksa sebelum menyetujui permintaan."
              : "Jelaskan alasan penolakan agar keputusan terdokumentasi dengan jelas."}
          </p>

          {/* REQUEST INFORMATION */}
          <div className="request-confirm-info">
            <div>
              <span>Nomor Request</span>
              <strong>{requestNo}</strong>
            </div>

            <div>
              <span>Pemohon</span>
              <strong>{requesterName}</strong>
            </div>
          </div>

          {/* MANDATORY REJECTION REASON */}
          {!isApprove && (
            <div className="request-rejection-section">
              <label
                className="request-rejection-label"
                htmlFor={`reason-${requestNo}`}
              >
                <MessageSquareText size={16} />

                <span>
                  Alasan Penolakan
                  <span className="request-required">
                    *
                  </span>
                </span>
              </label>

              <textarea
                ref={reasonRef}
                id={`reason-${requestNo}`}
                name="rejection_reason"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);

                  if (errorMessage) {
                    setErrorMessage("");
                  }
                }}
                placeholder="Contoh: Permintaan belum dapat disetujui karena spesifikasi perlu dievaluasi kembali."
                rows={4}
                required
                minLength={10}
                maxLength={1000}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={
                  errorMessage
                    ? `reason-error-${requestNo}`
                    : undefined
                }
              />

              {errorMessage && (
                <p
                  id={`reason-error-${requestNo}`}
                  className="request-rejection-error"
                  role="alert"
                >
                  {errorMessage}
                </p>
              )}

              <div className="request-rejection-helper">
                <span>
                  Minimal 10 karakter
                </span>

                <span>
                  {reason.length}/1000
                </span>
              </div>
            </div>
          )}

          {/* ACTION BUTTONS */}
          <div className="request-confirm-actions">
            <button
              type="button"
              className="request-confirm-cancel"
              onClick={closeDialog}
            >
              Batal
            </button>

            <button
              type="button"
              className="request-confirm-submit"
              onClick={confirmAction}
            >
              {isApprove
                ? "Ya, Setujui"
                : "Ya, Tolak"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
