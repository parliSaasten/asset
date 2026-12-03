# Upgrade AssetFlow Internal 3.4 → 3.5

**Scope:** perbaikan UI Karyawan + Asset CRUD operasional + upload foto Create/Edit. Ini bukan perubahan skema yang menghapus tabel atau data.

## Sebelum mulai

1. Backup Supabase (database + Storage) dan salin project v3.4.
2. Jika pernah ada perubahan manual pada source, bandingkan dengan versi ini terlebih dahulu.
3. Gunakan akun IT Admin/Super Admin yang sudah ada. Jangan membuat database Supabase baru.
4. **Jangan menjalankan ulang migration 001–005**. Untuk upgrade v3.4 yang sudah berjalan, hanya migration 006.

## Migration 006

Buka Supabase → Project yang benar → SQL Editor → New Query. Jalankan seluruh isi:

`supabase/migrations/006_asset_ui_photo_crud.sql`

Migration ini:
- menambahkan `archived_at` dan `archived_by` pada aset;
- memperbarui MIME types bucket privat `asset-files` agar WebP dapat disimpan;
- menambahkan RPC `archive_asset` dan `restore_asset` dengan pemeriksaan role, perusahaan, status, dan assignment;
- menahan perubahan operasional pada aset arsip;
- **tidak menjalankan TRUNCATE/DROP TABLE/DELETE** untuk data kantor.

Jalankan read-only verifier di `docs/VERIFY_V35.sql`, lalu lihat hasilnya. Jika ada error di SQL Editor, **jangan teruskan** menjalankan aplikasi v3.5 pada database tersebut; simpan pesan error dan lakukan diagnosis.

## Source

Extract project ke folder **baru** dan pindahkan `.env.local` dari project v3.4 yang sudah berjalan. Jangan ikut mengunggah `.env.local` ke GitHub.

```powershell
npm install
npm run validate
npm run typecheck
npm run build
npm run dev
```

Buka http://localhost:3000. Dalam `.env.local`, pastikan `ASSETFLOW_DEMO_MODE=false`. Jika production build digunakan, atur `NEXT_PUBLIC_APP_URL` ke URL sebenarnya dan HTTPS.

## Apa yang berubah?

- **Karyawan:** dashboard mini, filter horizontal (termasuk dark mode), daftar tabel tetap readable, Add/Edit memakai modal yang tak lagi membuka form di dalam baris tabel.
- **Aset Kantor:** Create, Read/Detail, Edit, Archive, Restore; arsip menjaga semua histori. Assignment dan maintenance yang belum selesai memblokir arsip.
- **Foto aset:** picker + preview di Create/Edit. File maksimal 4 MB, JPG/PNG/WebP, disimpan dalam Supabase private Storage. Foto lama tetap bisa dilihat; penggantian foto dicatat sebagai lampiran foto baru.
- **Asset List:** tombol View/Edit/Archive/Restore di tabel; filter status menambahkan `Diarsipkan`.

## Important caveats

- Archive ≠ hard delete. Asset Tag tidak dilepaskan dan data lama tidak dihapus; untuk keperluan audit internal ini sengaja dipertahankan.
- Foto menggunakan dua sistem: file di Supabase Storage dan path di database. Jika file upload gagal, aset masih mungkin tersimpan dan ditampilkan pesan gagal upload. Lakukan upload ulang.
- File lama tidak otomatis dihapus saat foto diganti agar bukti perubahan tetap tersimpan.
- Migration dan UAT ini **belum dieksekusi** pada Supabase pengguna oleh pembuat artefak. Jangan rollout ke seluruh karyawan sebelum checklist lulus.
