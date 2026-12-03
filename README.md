# AssetFlow Internal v3.6 — Foto Karyawan pada Create & Edit

**Tambahan v3.6:** unggah / ganti / hapus foto profil karyawan, preview sebelum simpan, avatar di direktori, dan penyimpanan privat melalui Supabase Storage. Ini adalah kelanjutan dari AssetFlow v3.5 (bukan aplikasi baru).

Data karyawan dan aset lama dipertahankan; aplikasi tidak mengunduh atau mengekspos foto ke URL publik. Akses foto melalui endpoint terautentikasi khusus IT Admin.

## Upgrade dari v3.5 yang sudah berjalan

1. Backup database Supabase **dan file Storage**. Jangan menghapus project / akun / tabel lama.
2. Extract ZIP ke folder baru. Salin `.env.local` dari project v3.5 dan pastikan `ASSETFLOW_DEMO_MODE=false`.
3. Buka Supabase → SQL Editor. Jalankan **hanya** `supabase/migrations/007_employee_photos.sql`, setelah migrasi 001–006 sudah sukses.
4. Jalankan query `docs/VERIFY_V36.sql`, pastikan kolom `employees.photo_path` ditemukan dan bucket privat `asset-files` tersedia.
5. Stop server lama, kemudian jalankan:

```powershell
npm install
npm run validate
npm run typecheck
npm run build
npm run dev
```

6. Buka `http://localhost:3000/employees`, masuk sebagai IT Admin. Tambah karyawan + foto, edit + ganti, hapus foto, refresh dan pastikan perubahan tersimpan.
7. Gunakan `docs/UAT_V36.md` untuk checklist verifikasi dan kondisi kegagalan.

**Keamanan:** foto ditaruh di storage private `asset-files`, dengan path `<organization-id>/employees/<employee-id>/profile/<random>.ext`, bukan sebagai URL publik; nilai path diperiksa melalui database constraint. Aksi upload/ganti/hapus dibatasi IT Admin dan Super Admin, sedangkan halaman pengambilan foto memeriksa login dan organisasi sebelum menerbitkan signed URL 60 detik. JPG, PNG, dan WebP maksimal 4 MB.

**Jika foto gagal:** data karyawan bisa sudah tersimpan. Sistem menampilkan pemberitahuan agar admin mencoba upload ulang dari Edit. Tidak perlu membuat duplikat karyawan.

**Catatan:** kode dan struktur project sudah diperiksa secara statis; build penuh dan Supabase UAT tidak dapat dijalankan dalam environment pembuatan paket. Uji dan backup sebelum rollout ke karyawan.

---

# AssetFlow Internal v3.5 — UI & Asset CRUD Stabilization

**Update untuk hasil UAT:** antarmuka Karyawan diperbaiki menyeluruh; Asset List memiliki Create/Read/Edit/Archive/Restore; foto aset bisa diunggah **saat Create dan Edit** melalui picker yang menampilkan preview. Tetap menggunakan Next.js + Supabase milik perusahaan.

**Penting:** Ini source candidate untuk UAT lanjutan, **bukan** bukti semua modul telah lulus E2E atau telah di-deploy pada Supabase kamu.

## Langkah upgrade

Dari v3.4 yang sudah berjalan, backup Supabase dan jalankan **hanya** `supabase/migrations/006_asset_ui_photo_crud.sql`. Ikuti [UPGRADE_V35.md](docs/UPGRADE_V35.md), validasi menggunakan [VERIFY_V35.sql](docs/VERIFY_V35.sql), dan uji skenario di [UAT_V35.md](docs/UAT_V35.md).

## Jalankan lokal

```powershell
Copy-Item .env.example .env.local    # hanya jika belum ada; jangan overwrite setting milikmu
npm install
npm run validate
npm run typecheck
npm run build
npm run dev
```

**Env:** `ASSETFLOW_DEMO_MODE=false`, lalu isi Supabase URL/key yang sudah kamu miliki. Jangan pernah mengunggah `.env.local` atau kunci server ke GitHub.

---

# AssetFlow Internal v3.4 — UAT Fix Edition

> Full source code based on v3.3.1. Seven internal UAT findings addressed. **Not declared production-ready until staging build + DB UAT pass.**

**Quick start:** read [`docs/UPGRADE_V34.md`](docs/UPGRADE_V34.md) and [`docs/UAT_V34_FIXES.md`](docs/UAT_V34_FIXES.md) before updating Supabase. Migration **005** required on top of 001–004. All existing data is preserved.

# AssetFlow v3.3 — Internal Asset Operations

**Aplikasi pengelolaan aset kantor dan aset yang dipinjamkan kepada karyawan.** Bukan produk subscription/SaaS komersial. Revisi ini merupakan **FULL PROJECT** dari v3.2, bukan patch satu file. Login dan database Supabase lama tetap digunakan.

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Motion, modern responsive CSS, Supabase Auth, PostgreSQL, RLS, private Storage. Tidak memerlukan XAMPP.

## Apa yang tersedia

**IT Admin:** Dashboard, Aset Kantor (otomatis/manual/hybrid Asset Tag), Serah Terima Aset (assign, return, transfer dalam satu transaksi, BAST cetak), Permintaan Aset, Maintenance, Stock Opname (checklist fisik + temuan selisih), Stok Perlengkapan, Laporan Kerusakan, Master Data (Karyawan, Departemen, Lokasi, Kategori, Vendor), Offboarding, Laporan, Audit dan Pengaturan.

**Karyawan:** Beranda Saya, Aset Saya, Permintaan Saya, Laporkan Kerusakan pada aset miliknya, Profil Saya. Akses data dibatasi pula di Supabase RLS, tidak hanya sidebar.

## Upgrade dari v3.2 milik kamu — penting

1. **Backup** database Supabase dan folder project v3.2 terlebih dahulu. Jangan menghapus aset atau user yang ada.
2. Extract ZIP v3.3 ke folder baru, misalnya `C:\Projects\assetflow-internal-v3.3`.
3. Salin `.env.local` dari project v3.2 **tanpa mengirimkan secret ke siapapun**. Pastikan `ASSETFLOW_DEMO_MODE=false` dan `ASSETFLOW_ALLOW_SELF_SIGNUP=false`.
4. Supabase → **SQL Editor**, jalankan **HANYA** `supabase/migrations/004_internal_operations.sql`. Migrasi 001–003 harus sudah diterapkan sebelumnya. Uji pada branch/staging dahulu jika data kantor telah digunakan.
5. Jalankan `docs/VERIFY_V33.sql` di Supabase SQL Editor (read-only); pastikan tabel & function baru tersedia.
6. Stop proses Next.js v3.2 (`Ctrl+C`), buka PowerShell di folder v3.3 dan jalankan:

```powershell
npm install
npm run validate
npm run typecheck
npm run build
npm run dev
```

7. Buka `http://localhost:3000` dan login menggunakan **akun Supabase lama**. Data perusahaan, karyawan, dan aset yang sudah ada seharusnya tetap muncul.
8. Jalankan checklist di `docs/ACCEPTANCE_TESTS.md` sebelum dipakai seluruh karyawan.

### Contoh `.env.local` (jangan berbagi nilai yang asli)

```dotenv
ASSETFLOW_DEMO_MODE=false
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SECRET
NEXT_PUBLIC_APP_URL=http://localhost:3000
ASSETFLOW_ENV=development
ASSETFLOW_ALLOW_SELF_SIGNUP=false
CRON_SECRET=GENERATE_A_LONG_RANDOM_SECRET
```

`SUPABASE_SERVICE_ROLE_KEY` hanya untuk proses server-side seperti invitation; **jangan** menggunakan prefix `NEXT_PUBLIC_` atau membagikannya melalui screenshot.

## Catatan fitur

- **Stock Opname:** Asset Tag dapat diketik/discan lewat scanner keyboard. QR cetak membuka Asset Detail; tidak ada klaim bahwa pemindai kamera in-app bekerja di semua browser. Hasil `matched/attention` dicatat tanpa diam-diam mengubah aset master atau menandainya hilang.
- **Transfer:** menggunakan fungsi PostgreSQL `transfer_asset` agar old custody ditutup, new custody dibuat, histori dan audit masuk sebagai satu transaksi.
- **Offboarding:** case/checklist dibuat oleh IT Admin. **Hanya Super Admin** dapat memfinalisasi dan menonaktifkan user terkait, setelah semua aset ditarik/ditransfer.
- **Laporan Kerusakan:** karyawan yang akunnya terhubung ke `employees` dapat melapor atas aset yang memang di-assign kepadanya. IT Admin menerima laporan dan dapat mengelola tindak lanjut di Maintenance.
- **Departemen:** merupakan agregasi `employees.department`, bukan tabel kedua yang dapat membuat data tidak sinkron.
- **Asset Tag:** aturan penomoran dari v3.2 tetap dipertahankan.
- **Demo Mode:** `ASSETFLOW_DEMO_MODE=true` hanya untuk melihat UI dan data contoh. Tidak menyimpan mutation. Data nyata di Supabase menggunakan `false`.
- **Database:** struktur legacy seperti `organizations.plan` tidak dibuang secara destruktif. UI komersial sudah tidak dipakai.
- **BAST:** cetak browser/Save to PDF; belum tanda tangan elektronik.

## Hak akses dan pengujian

Baca [navigasi dan role](docs/NAVIGATION_RBAC.md), [uji penerimaan](docs/ACCEPTANCE_TESTS.md), dan [panduan migrasi](docs/UPGRADE_V33.md).

**Validasi artefak:** syntax TypeScript/TSX dan import internal diperiksa. Build Next.js, migrasi ke Supabase asli, lint/security test, dan uji alur browser harus dijalankan di environment kamu sebelum dinyatakan siap produksi. Kode ini tidak otomatis melakukan deployment atau perubahan pada database kamu.


### Patch v3.3.1 — Employee Code uniqueness
Handled SQLSTATE 23505 `employees_org_code_uidx` and employee email duplicates with inline messages on Employees page. No new SQL migration is required; see `docs/EMPLOYEE_DUPLICATE_CODE_FIX.md`.
