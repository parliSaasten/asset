"use client";
import { Printer } from "lucide-react";
import { useActionToast } from "@/components/action-toast";

export function PrintDocumentButton({ label = "Cetak / Simpan PDF", className = "button button-primary no-print" }: { label?: string; className?: string }) {
  const { notify } = useActionToast();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        notify({
          type: "info",
          title: "Menyiapkan Dokumen Cetak",
          message: "Membuka jendela cetak browser...",
          durationMs: 2500,
        });
        window.setTimeout(() => window.print(), 120);
      }}
    >
      <Printer size={17} /> {label}
    </button>
  );
}
