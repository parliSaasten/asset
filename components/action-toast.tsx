"use client";

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";

export type ToastTone = "success" | "error" | "warning" | "info";

export type ToastInput = {
  type?: ToastTone;
  title?: string;
  message: string;
  durationMs?: number;
};

type ToastItem = {
  id: string;
  type: ToastTone;
  title: string;
  message: string;
  durationMs: number;
};

type ActionToastContextValue = {
  notify: (input: ToastInput) => void;
  dismiss: (id: string) => void;
};

const ActionToastContext = createContext<ActionToastContextValue>({
  notify: () => {},
  dismiss: () => {},
});

export function useActionToast() {
  return useContext(ActionToastContext);
}

const DEFAULT_TITLES: Record<ToastTone, string> = {
  success: "Berhasil",
  error: "Terjadi Kesalahan",
  warning: "Perhatian",
  info: "Informasi",
};

const ACTION_QUERY_KEYS = [
  "demoMutation",
  "forbidden",
  "loggedIn",
  "loggedOut",
  "orgCreated",
  "passwordUpdated",
  "checkEmail",
  "resetSent",
  "authError",
  "created",
  "updated",
  "deleted",
  "archived",
  "restored",
  "assigned",
  "returned",
  "transferred",
  "statusChanged",
  "photoUploaded",
  "photoFailed",
  "uploaded",
  "imported",
  "archiveError",
  "restoreError",
  "employeeStatus",
  "statusError",
  "code",
  "invited",
  "accessUpdated",
  "approved",
  "rejected",
  "fulfilled",
  "auditWarning",
  "adjusted",
  "readAll",
  "readOne",
  "sessionCreated",
  "verified",
  "completed",
  "error",
] as const;

function resolveUrlToasts(
  pathname: string,
  params: URLSearchParams
): ToastInput[] {
  const out: ToastInput[] = [];

  if (params.has("demoMutation")) {
    out.push({
      type: "info",
      title: "Mode Preview",
      message:
        "Aksi disimulasikan. Sambungkan Supabase untuk menyimpan perubahan secara permanen.",
    });
  }

  if (params.has("forbidden")) {
    out.push({
      type: "warning",
      title: "Akses Dibatasi",
      message:
        "Role akun Anda tidak memiliki izin untuk mengakses area tersebut.",
    });
  }

  if (params.has("loggedIn")) {
    out.push({
      type: "success",
      title: "Berhasil Masuk",
      message: "Selamat datang kembali di workspace AssetFlow.",
    });
  }

  if (params.has("loggedOut")) {
    out.push({
      type: "info",
      title: "Sesi Berakhir",
      message: "Anda telah berhasil keluar dari sistem.",
    });
  }

  if (params.has("orgCreated")) {
    out.push({
      type: "success",
      title: "Workspace Siap",
      message: "Organisasi perusahaan berhasil dibuat.",
    });
  }

  if (params.has("passwordUpdated")) {
    out.push({
      type: "success",
      title: "Password Diperbarui",
      message: "Password akun Anda berhasil diganti.",
    });
  }

  if (params.has("checkEmail")) {
    out.push({
      type: "success",
      title: "Cek Email Anda",
      message:
        "Pendaftaran berhasil. Silakan buka tautan verifikasi di email Anda.",
    });
  }

  if (params.has("resetSent")) {
    out.push({
      type: "info",
      title: "Tautan Pemulihan Dikirim",
      message:
        "Jika alamat email terdaftar, instruksi reset password telah dikirimkan.",
    });
  }

  if (params.has("authError")) {
    out.push({
      type: "error",
      title: "Autentikasi Gagal",
      message:
        "Tautan autentikasi tidak valid atau sudah kedaluwarsa.",
    });
  }

  // --- EMPLOYEES ---
  if (pathname.startsWith("/employees")) {
    const empStatus = params.get("employeeStatus");
    const statusErr = params.get("statusError");
    const err = params.get("error");
    const code = params.get("code");
    const archived = params.get("archived");

    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Karyawan Ditambahkan",
        message: "Data karyawan baru berhasil disimpan.",
      });
    }
    if (params.has("updated")) {
      out.push({
        type: "success",
        title: "Karyawan Diperbarui",
        message: "Perubahan data karyawan berhasil disimpan.",
      });
    }
    if (archived) {
      const count = Number(archived);
      out.push({
        type: "success",
        title: "Karyawan Dinonaktifkan",
        message:
          count > 1
            ? `${count} karyawan berhasil dinonaktifkan. Riwayat aset tetap tersimpan.`
            : "Karyawan berhasil dinonaktifkan. Riwayat aset tetap tersimpan.",
      });
    }
    if (empStatus === "activated") {
      out.push({
        type: "success",
        title: "Karyawan Diaktifkan",
        message: "Status karyawan berhasil diaktifkan kembali.",
      });
    } else if (empStatus === "deactivated") {
      out.push({
        type: "success",
        title: "Karyawan Dinonaktifkan",
        message: "Status karyawan berhasil dinonaktifkan.",
      });
    }
    if (params.has("photoFailed")) {
      out.push({
        type: "warning",
        title: "Foto Gagal Diproses",
        message:
          "Data karyawan tersimpan, namun foto gagal diunggah. Silakan coba ulang melalui Edit.",
      });
    }
    if (statusErr) {
      out.push({
        type: "error",
        title: "Gagal Mengubah Status",
        message:
          statusErr === "restore-failed"
            ? "Gagal mengaktifkan kembali data karyawan."
            : "Data karyawan tidak ditemukan.",
      });
    }
    if (err) {
      const map: Record<string, string> = {
        "duplicate-code": code
          ? `Kode karyawan ${code} sudah digunakan.`
          : "Kode karyawan sudah digunakan.",
        "duplicate-email": "Email karyawan sudah terdaftar.",
        "duplicate-edit":
          "Kode atau alamat email sudah digunakan oleh karyawan lain.",
        "archive-blocked":
          "Karyawan tidak dapat dinonaktifkan karena masih memegang aset atau memiliki akun login aktif.",
        noselection: "Pilih setidaknya satu karyawan terlebih dahulu.",
        "too-many": "Maksimal 100 karyawan dalam satu operasi massal.",
        "not-found": "Data karyawan tidak ditemukan.",
        "invalid-photo":
          "Foto harus berformat JPG, PNG, atau WebP maksimal 4 MB.",
        "photo-conflict":
          "Pilih ganti foto atau hapus foto, bukan keduanya sekaligus.",
        "update-failed":
          "Gagal memperbarui data karyawan. Silakan coba kembali.",
      };
      out.push({
        type: err === "noselection" || err === "too-many" ? "warning" : "error",
        title: "Aksi Karyawan Gagal",
        message: map[err] ?? "Terjadi kesalahan saat memproses data karyawan.",
      });
    }
    return out;
  }

  // --- REQUESTS ---
  if (pathname.startsWith("/requests")) {
    const err = params.get("error");
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Permintaan Diajukan",
        message:
          "Permintaan aset berhasil dikirim dan menunggu persetujuan tim IT.",
      });
    }
    if (params.has("approved")) {
      out.push({
        type: "success",
        title: "Permintaan Disetujui",
        message:
          "Permintaan aset telah disetujui dan siap dipenuhi (fulfill).",
      });
    }
    if (params.has("rejected")) {
      out.push({
        type: "warning",
        title: "Permintaan Ditolak",
        message:
          "Keputusan penolakan beserta alasan telah berhasil dicatat.",
      });
    }
    if (params.has("fulfilled")) {
      out.push({
        type: "success",
        title: "Permintaan Terpenuhi",
        message:
          "Aset berhasil ditugaskan ke pemohon dan permintaan telah selesai.",
      });
    }
    if (params.has("auditWarning")) {
      out.push({
        type: "warning",
        title: "Catatan Audit",
        message:
          "Keputusan tersimpan, namun pencatatan riwayat audit mengalami kendala.",
      });
    }
    if (err) {
      const map: Record<string, string> = {
        "invalid-justification":
          "Alasan / justifikasi permintaan minimal 5 karakter.",
        "invalid-request":
          "Formulir permintaan aset belum lengkap atau tidak valid.",
        "no-employee-link":
          "Akun Anda belum terhubung dengan data karyawan. Hubungi Admin IT.",
        "not-submitted":
          "Permintaan ini sudah diproses sebelumnya.",
        "invalid-rejection":
          "Alasan penolakan wajib diisi antara 10 sampai 1000 karakter.",
        "fulfill-failed":
          "Gagal memenuhi permintaan. Pastikan aset yang dipilih masih berstatus Available.",
      };
      out.push({
        type: err === "not-submitted" ? "warning" : "error",
        title: "Permintaan Tidak Dapat Diproses",
        message: map[err] ?? "Gagal memproses permintaan aset.",
      });
    }
    return out;
  }

  // --- MAINTENANCE ---
  if (pathname.startsWith("/maintenance")) {
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Tiket Maintenance Dibuat",
        message:
          "Tiket perbaikan berhasil dibuka dan status aset diubah menjadi Maintenance.",
      });
    }
    if (params.has("updated")) {
      out.push({
        type: "success",
        title: "Maintenance Diperbarui",
        message: "Status dan biaya perbaikan aset berhasil diperbarui.",
      });
    }
    if (params.has("error")) {
      out.push({
        type: "error",
        title: "Gagal Memproses Maintenance",
        message: "Terjadi kendala saat menyimpan data tiket perbaikan.",
      });
    }
    return out;
  }

  // --- INVENTORY ---
  if (pathname.startsWith("/inventory")) {
    const err = params.get("error");
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Item Stok Ditambahkan",
        message: "Master stok perlengkapan baru berhasil disimpan.",
      });
    }
    if (params.has("adjusted")) {
      out.push({
        type: "success",
        title: "Stok Diperbarui",
        message: "Penyesuaian jumlah stok perlengkapan berhasil disimpan.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Gagal Menyimpan Stok",
        message:
          err === "duplicate"
            ? "Kode SKU sudah terdaftar. Gunakan kode SKU lain."
            : err === "adjust-failed"
              ? "Penyesuaian stok gagal. Pastikan stok akhir tidak bernilai negatif."
              : "Terjadi kesalahan saat memproses stok perlengkapan.",
      });
    }
    return out;
  }

  // --- STOCK OPNAME ---
  if (pathname.startsWith("/stock-opname")) {
    const verified = params.get("verified");
    const err = params.get("error");
    if (params.has("sessionCreated") || params.has("created")) {
      out.push({
        type: "success",
        title: "Sesi Stock Opname Dibuat",
        message:
          "Sesi pemeriksaan fisik baru telah dibuka dan siap menerima verifikasi aset.",
      });
    }
    if (verified) {
      const matched = verified === "matched";
      out.push({
        type: matched ? "success" : "warning",
        title: matched ? "Verifikasi Aset Sesuai" : "Temuan Selisih Tercatat",
        message: matched
          ? "Pemeriksaan fisik disimpan: kondisi dan lokasi sesuai data master."
          : "Pemeriksaan disimpan dengan catatan selisih untuk ditindaklanjuti tim IT.",
      });
    }
    if (params.has("completed")) {
      out.push({
        type: "success",
        title: "Stock Opname Selesai",
        message: "Sesi pemeriksaan fisik telah diselesaikan dan ditutup.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Verifikasi Gagal",
        message:
          err === "tag-not-found"
            ? "Nomor Asset Tag tidak ditemukan dalam inventaris perusahaan."
            : "Gagal menyimpan data pemeriksaan stock opname.",
      });
    }
    return out;
  }

  // --- ISSUES ---
  if (pathname.startsWith("/issues")) {
    const err = params.get("error");
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Laporan Terkirim",
        message: "Laporan kerusakan aset berhasil dikirim ke tim IT.",
      });
    }
    if (params.has("updated")) {
      out.push({
        type: "success",
        title: "Status Laporan Diperbarui",
        message: "Status penanganan laporan kerusakan berhasil disimpan.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Gagal Mengirim Laporan",
        message:
          err === "no-employee-link"
            ? "Akun belum terhubung dengan data karyawan. Hubungi Admin IT."
            : err === "not-assigned"
              ? "Aset tersebut tidak sedang tercatat dipinjamkan pada akun Anda."
              : "Terjadi kesalahan saat memproses laporan kerusakan.",
      });
    }
    return out;
  }

  // --- LOCATIONS ---
  if (pathname.startsWith("/locations")) {
    const err = params.get("error");
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Lokasi Ditambahkan",
        message: "Lokasi aset baru berhasil disimpan.",
      });
    }
    if (params.has("updated")) {
      out.push({
        type: "success",
        title: "Lokasi Diperbarui",
        message: "Perubahan data lokasi aset berhasil disimpan.",
      });
    }
    if (params.has("deleted")) {
      out.push({
        type: "success",
        title: "Lokasi Dihapus",
        message: "Lokasi aset yang tidak terpakai berhasil dihapus.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Aksi Lokasi Ditolak",
        message:
          err === "duplicate"
            ? "Kode atau nama lokasi sudah digunakan."
            : err === "in-use"
              ? "Lokasi tidak dapat dihapus karena masih digunakan oleh aset, stok, atau stock opname."
              : "Data lokasi tidak ditemukan.",
      });
    }
    return out;
  }

  // --- CATEGORIES ---
  if (pathname.startsWith("/categories")) {
    const err = params.get("error");
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Kategori Ditambahkan",
        message: "Kategori aset baru berhasil disimpan.",
      });
    }
    if (params.has("updated")) {
      out.push({
        type: "success",
        title: "Kategori Diperbarui",
        message: "Nama kategori aset berhasil diperbarui.",
      });
    }
    if (params.has("deleted")) {
      out.push({
        type: "success",
        title: "Kategori Dihapus",
        message: "Kategori aset yang tidak terpakai berhasil dihapus.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Aksi Kategori Ditolak",
        message:
          err === "duplicate"
            ? "Nama kategori aset sudah digunakan."
            : err === "in-use"
              ? "Kategori masih digunakan pada aset atau permintaan. Ubah kategorinya terlebih dahulu."
              : "Data kategori tidak ditemukan.",
      });
    }
    return out;
  }

  // --- VENDORS ---
  if (pathname.startsWith("/vendors")) {
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Vendor Ditambahkan",
        message: "Data vendor / mitra baru berhasil disimpan.",
      });
    }
    if (params.has("error")) {
      out.push({
        type: "error",
        title: "Gagal Menyimpan Vendor",
        message: "Periksa kembali data vendor dan coba lagi.",
      });
    }
    return out;
  }

  // --- OFFBOARDING ---
  if (pathname.startsWith("/offboarding")) {
    const err = params.get("error");
    if (params.has("created")) {
      out.push({
        type: "success",
        title: "Offboarding Dimulai",
        message: "Checklist pengembalian aset karyawan berhasil dibuat.",
      });
    }
    if (params.has("completed")) {
      out.push({
        type: "success",
        title: "Offboarding Selesai",
        message:
          "Proses offboarding tuntas dan akun karyawan terkait telah dinonaktifkan.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Offboarding Belum Dapat Diselesaikan",
        message:
          err === "has-assets"
            ? "Kembalikan atau transfer seluruh aset karyawan terlebih dahulu."
            : err === "invalid-employee"
              ? "Pilih karyawan aktif dari organisasi perusahaan sendiri."
              : "Gagal memproses offboarding karyawan.",
      });
    }
    return out;
  }

  // --- NOTIFICATIONS ---
  if (pathname.startsWith("/notifications")) {
    if (params.has("readAll")) {
      out.push({
        type: "success",
        title: "Notifikasi Diperbarui",
        message: "Semua notifikasi berhasil ditandai sebagai sudah dibaca.",
      });
    }
    if (params.has("readOne")) {
      out.push({
        type: "success",
        title: "Notifikasi Dibaca",
        message: "Notifikasi berhasil ditandai sudah dibaca.",
      });
    }
    return out;
  }

  // --- SETTINGS ---
  if (pathname.startsWith("/settings")) {
    const err = params.get("error");
    if (params.has("updated")) {
      out.push({
        type: "success",
        title: "Pengaturan Disimpan",
        message:
          "Identitas perusahaan dan aturan penomoran aset berhasil diperbarui.",
      });
    }
    if (params.has("invited")) {
      out.push({
        type: "success",
        title: "Undangan Terkirim",
        message: "Undangan akses pengguna berhasil dikirim melalui email.",
      });
    }
    if (params.has("accessUpdated")) {
      out.push({
        type: "success",
        title: "Hak Akses Diperbarui",
        message:
          "Peran, tautan data karyawan, dan status akun berhasil disimpan.",
      });
    }
    if (err) {
      out.push({
        type: "error",
        title: "Gagal Menyimpan Pengaturan",
        message:
          err === "self-demote"
            ? "Tidak dapat menonaktifkan atau menurunkan role Super Admin akun sendiri."
            : err === "invite-failed"
              ? "Gagal mengirim undangan email. Pastikan alamat email valid dan belum terdaftar."
              : "Terjadi kesalahan saat menyimpan pengaturan.",
      });
    }
    return out;
  }

  // --- ASSIGNMENTS ---
  if (pathname.startsWith("/assignments")) {
    if (params.has("error")) {
      out.push({
        type: "error",
        title: "Serah Terima Gagal",
        message:
          "Gagal memproses serah terima aset. Pastikan status aset dan karyawan valid.",
      });
    }
    return out;
  }

  // --- SIGNUP / AUTH ---
  if (pathname.startsWith("/signup")) {
    if (params.has("error")) {
      out.push({
        type: "error",
        title: "Pendaftaran Gagal",
        message:
          "Gagal membuat akun. Pastikan password memenuhi syarat dan email belum terdaftar.",
      });
    }
    return out;
  }

  // --- ASSETS & FALLBACK ---
  const imported = params.get("imported");
  if (imported) {
    out.push({
      type: "success",
      title: "Import Aset Berhasil",
      message: `Berhasil mengimpor ${imported} data aset dari file CSV.`,
    });
  }

  const hasCreated = params.has("created");
  const hasAssigned = params.has("assigned");

  if (hasCreated && hasAssigned) {
    out.push({
      type: "success",
      title: "Aset Terdaftar & Ditugaskan",
      message:
        "Aset baru berhasil dibuat dan langsung diserahkan kepada karyawan.",
    });
  } else {
    if (hasCreated) {
      out.push({
        type: "success",
        title: "Aset Berhasil Dibuat",
        message: "Aset baru terdaftar dan tercatat dalam audit lifecycle.",
      });
    }
    if (hasAssigned) {
      out.push({
        type: "success",
        title: "Aset Diserahkan",
        message:
          "Aset berhasil diserahkan kepada karyawan dan tercatat di riwayat serah terima.",
      });
    }
  }

  if (params.has("updated")) {
    out.push({
      type: "success",
      title: "Data Aset Diperbarui",
      message: "Perubahan detail aset berhasil disimpan.",
    });
  }
  if (params.has("archived")) {
    out.push({
      type: "success",
      title: "Aset Diarsipkan",
      message:
        "Aset berhasil diarsipkan tanpa menghapus riwayat penugasan.",
    });
  }
  if (params.has("restored")) {
    out.push({
      type: "success",
      title: "Aset Dipulihkan",
      message: "Aset berhasil dipulihkan dan kembali ke daftar aktif.",
    });
  }
  if (params.has("returned")) {
    out.push({
      type: "success",
      title: "Aset Dikembalikan",
      message: "Pengembalian aset berhasil diproses dan dicatat.",
    });
  }
  if (params.has("transferred")) {
    out.push({
      type: "success",
      title: "Aset Ditransfer",
      message:
        "Kepemilikan aset berhasil dialihkan ke karyawan penerima baru.",
    });
  }
  if (params.has("statusChanged")) {
    out.push({
      type: "success",
      title: "Status Aset Diperbarui",
      message: "Perubahan status operasional aset berhasil diterapkan.",
    });
  }
  if (params.has("photoUploaded") && !params.has("updated")) {
    out.push({
      type: "success",
      title: "Foto Aset Tersimpan",
      message: "Foto utama aset berhasil diperbarui.",
    });
  }
  if (params.has("uploaded")) {
    out.push({
      type: "success",
      title: "Dokumen Diunggah",
      message: "File lampiran aset berhasil disimpan.",
    });
  }
  if (params.has("photoFailed")) {
    out.push({
      type: "warning",
      title: "Foto Gagal Diunggah",
      message:
        "Data aset tersimpan, tetapi foto gagal disimpan. Silakan unggah ulang.",
    });
  }
  if (params.has("archiveError")) {
    out.push({
      type: "error",
      title: "Tidak Dapat Mengarsipkan Aset",
      message:
        "Selesaikan penugasan aktif atau tiket maintenance terlebih dahulu.",
    });
  }
  if (params.has("restoreError")) {
    out.push({
      type: "error",
      title: "Gagal Memulihkan Aset",
      message: "Pemulihan aset gagal. Periksa hak akses dan data Supabase.",
    });
  }

  const assetErr = params.get("error");
  if (assetErr) {
    const map: Record<string, string> = {
      "invalid-photo":
        "Foto harus berupa gambar JPG, PNG, atau WebP maksimal 4 MB.",
      "duplicate-tag":
        "Nomor Asset Tag sudah digunakan. Masukkan nomor lain yang unik.",
      assignment:
        "Pendaftaran dan penugasan aset gagal. Pastikan karyawan aktif dan data valid.",
      archived: "Pulihkan aset terlebih dahulu sebelum melakukan perubahan.",
      "forbidden-tag":
        "Hanya Super Admin yang dapat mengubah nomor Asset Tag.",
      "invalid-attachment":
        "Dokumen lampiran tidak didukung atau melebihi batas maksimal 10 MB.",
      "csv-empty": "Pilih file CSV yang valid dan memiliki baris data.",
      "csv-too-large":
        "Ukuran CSV melebihi batas maksimal (2 MB atau 500 baris).",
      "csv-missing-name":
        "Kolom header 'name' wajib ada pada baris pertama CSV.",
      "import-failed":
        "Gagal mengimpor file CSV. Periksa keunikan Asset Tag dan format data.",
      "action-failed":
        "Gagal memproses perubahan aset. Silakan periksa data dan coba lagi.",
    };
    out.push({
      type: assetErr === "archived" ? "warning" : "error",
      title: "Aksi Tidak Berhasil",
      message: map[assetErr] ?? "Terjadi kendala saat memproses aksi.",
    });
  }

  return out;
}

function UrlActionToastListener({
  notify,
}: {
  notify: (input: ToastInput) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  useEffect(() => {
    if (!queryString) return;

    const params = new URLSearchParams(queryString);
    const hasAnyActionKey = ACTION_QUERY_KEYS.some((key) =>
      params.has(key)
    );
    if (!hasAnyActionKey) return;

    const toasts = resolveUrlToasts(pathname, params);
    toasts.forEach((item) => notify(item));

    const hasError = toasts.some(
      (item) => item.type === "error" || item.type === "warning"
    );
    window.dispatchEvent(
      new CustomEvent("assetflow:action-complete", {
        detail: { pathname, hasError },
      })
    );

    const cleanUrl = new URL(window.location.href);
    ACTION_QUERY_KEYS.forEach((key) =>
      cleanUrl.searchParams.delete(key)
    );
    const nextHref =
      cleanUrl.pathname + cleanUrl.search + cleanUrl.hash;
    window.history.replaceState(window.history.state, "", nextHref);
  }, [pathname, queryString, notify]);

  return null;
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, item.durationMs);
    return () => window.clearTimeout(timer);
  }, [item.id, item.durationMs, paused, onDismiss]);

  const Icon =
    item.type === "success"
      ? CheckCircle2
      : item.type === "error"
        ? XCircle
        : item.type === "warning"
          ? AlertTriangle
          : Info;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 36, scale: 0.95 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={`action-toast is-${item.type}`}
      role={item.type === "error" || item.type === "warning" ? "alert" : "status"}
      aria-live={item.type === "error" ? "assertive" : "polite"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="action-toast-icon">
        <Icon size={19} />
      </div>
      <div className="action-toast-body">
        <strong>{item.title}</strong>
        <p>{item.message}</p>
      </div>
      <button
        type="button"
        className="action-toast-close"
        aria-label="Tutup notifikasi"
        onClick={() => onDismiss(item.id)}
      >
        <X size={16} />
      </button>
      <div className="action-toast-progress">
        <i
          style={{
            animationDuration: `${item.durationMs}ms`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      </div>
    </motion.div>
  );
}

export function ActionToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const recentRef = useRef<{ signature: string; at: number }>({
    signature: "",
    at: 0,
  });

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((input: ToastInput) => {
    const type: ToastTone = input.type ?? "info";
    const title = input.title ?? DEFAULT_TITLES[type];
    const message = input.message.trim();
    if (!message) return;

    const now = Date.now();
    const signature = `${type}:${title}:${message}`;
    if (
      recentRef.current.signature === signature &&
      now - recentRef.current.at < 450
    ) {
      return;
    }
    recentRef.current = { signature, at: now };

    const durationMs =
      input.durationMs ??
      (type === "error" || type === "warning" ? 6000 : 4500);

    const id = `${now}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev.slice(-4), { id, type, title, message, durationMs }]);
  }, []);

  // Global delegated trigger for elements with data-action-toast
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const trigger = target.closest("[data-action-toast]");
      if (!trigger) return;
      const message = trigger.getAttribute("data-action-toast");
      if (!message) return;
      const rawType = trigger.getAttribute("data-action-toast-type");
      const type: ToastTone =
        rawType === "success" ||
        rawType === "error" ||
        rawType === "warning" ||
        rawType === "info"
          ? rawType
          : "info";
      const title = trigger.getAttribute("data-action-toast-title") ?? undefined;
      notify({ type, title, message });
    }
    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [notify]);

  const contextValue = useMemo(
    () => ({ notify, dismiss }),
    [notify, dismiss]
  );

  return (
    <ActionToastContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <UrlActionToastListener notify={notify} />
      </Suspense>
      {children}
      <div
        className="action-toast-viewport no-print"
        aria-label="Notifikasi aksi"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((item) => (
            <ToastCard key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </ActionToastContext.Provider>
  );
}
