"use client";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { useActionToast } from "@/components/action-toast";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { notify } = useActionToast();
  useEffect(() => {
    notify({
      type: "error",
      title: "Terjadi Gangguan Sistem",
      message: error?.message || "Permintaan tidak dapat diselesaikan. Silakan coba kembali.",
    });
  }, [error, notify]);

  return (
    <div className="error-state">
      <AlertTriangle size={38} />
      <h2>Terjadi kendala saat memproses permintaan</h2>
      <p>Permintaan dihentikan secara aman. Silakan coba kembali atau periksa koneksi data.</p>
      <button className="button button-primary" onClick={() => reset()}>Coba lagi</button>
    </div>
  );
}
