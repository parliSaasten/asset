
"use client";

import {
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import {
  Plus,
  ClipboardPlus,
  X,
  Send,
} from "lucide-react";

type Props = {
  children: ReactNode;
};

export function RequestCreateDialog({
  children,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    function handleComplete() {
      if (dialogRef.current?.open) {
        dialogRef.current.close();
        const form = document.getElementById(
          "assetflow-new-request-form"
        ) as HTMLFormElement | null;
        form?.reset();
      }
    }
    window.addEventListener("assetflow:action-complete", handleComplete);
    return () =>
      window.removeEventListener("assetflow:action-complete", handleComplete);
  }, []);

  function openDialog() {
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        className="button button-primary request-create-trigger"
        onClick={openDialog}
      >
        <Plus size={18} />
        Buat Permintaan
      </button>

      <dialog
        ref={dialogRef}
        className="request-create-dialog"
        aria-labelledby="request-create-title"
        aria-describedby="request-create-description"
      >
        <div className="request-create-dialog-header">
          <div className="request-create-header-icon">
            <ClipboardPlus size={23} />
          </div>

          <div className="request-create-header-text">
            <span>ASSET REQUEST</span>
            <h2 id="request-create-title">
              Buat Permintaan Aset
            </h2>

            <p id="request-create-description">
              Lengkapi informasi kebutuhan aset
              untuk proses review dan approval IT.
            </p>
          </div>

          <button
            type="button"
            className="request-create-close"
            aria-label="Tutup formulir"
            onClick={closeDialog}
          >
            <X size={20} />
          </button>
        </div>

        <div className="request-create-dialog-content">
          {children}
        </div>

        <div className="request-create-dialog-footer">
          <button
            type="button"
            className="request-create-cancel"
            onClick={closeDialog}
          >
            Batal
          </button>

          <button
            type="submit"
            form="assetflow-new-request-form"
            className="request-create-submit"
          >
            <Send size={16} />
            Ajukan Permintaan
          </button>
        </div>
      </dialog>
    </>
  );
}
