# AssetFlow v3.2 — Panduan upgrade dari v3.1 (Supabase yang sudah dipakai)

**Jangan mengulang SQL 001 atau 002 pada database yang sudah berisi data. Jangan hapus organisasi atau aset lama.**

## Langkah upgrade
1. **Backup database Supabase** dan salin folder proyek v3.1 (rollback). Jangan tempel secret ke chat.
2. Extract ZIP v3.2 ke folder BARU. Copy `.env.local` yang sudah berfungsi dari v3.1; pastikan `ASSETFLOW_DEMO_MODE=false` dan URL/key yang benar.
3. Di `.env.local`, ganti `ASSETFLOW_ALLOW_SELF_SIGNUP=false` agar tidak ada pendaftaran publik. Super Admin yang sudah ada tetap dapat login.
4. Supabase → SQL Editor → jalankan hanya `supabase/migrations/003_internal_asset_management.sql` (001 dan 002 harus sudah ada sebelumnya).
5. Buka PowerShell pada folder v3.2, jalankan `npm install`, `npm run validate`, `npm run typecheck`, `npm run build`, `npm run dev`.
6. Login dengan akun Supabase lama; buka **Administration → Organization** untuk mode nomor, prefix dan digit. Nama perusahaan lama tetap ada.
7. **Tambah Asset**: pilih otomatis atau manual. Kode lama tidak berubah. Untuk mengubah kode aset lama, login sebagai Super Admin, buka Edit Asset.
8. Buat Employee Master lalu Administrator → Users → hubungkan profil karyawan (saat undang akun baru). Employee melihat menu **Aset Saya** + **Permintaan Saya** saja.
9. Assign aset ke karyawan; buka **Assignments → Cetak BAST**, lalu gunakan Print → Save as PDF. Ini template tanpa tanda tangan elektronik, diisi dan ditandatangani secara manual.

## Kebijakan nomor inventaris
- `automatic`: Tag diberikan database, contoh `IT-00001` (atur 5 digit), atau `SAAS-001002` (6 digit seperti v3.1).
- `manual`: Harus mengisi Tag, contoh `IT-LPT-001`.
- `hybrid`: Pilih otomatis atau manual setiap pendaftaran.
- Nomor otomatis menggunakan counter **per organisasi**, dilock di PostgreSQL agar aman saat dua admin menambah asset bersamaan.
- Nomor manual wajib unik untuk organisasi dan dibatasi format 2–40 karakter `[A-Z0-9_./-]`.
- `asset_number_next` tidak bisa diturunkan selama prefix sama. Saat prefix diganti, kamu boleh mulai nomor baru dari 1; sistem menghindari kode yang sudah digunakan.
- Ganti prefix tidak mengubah tag lama. Nomor lama `SAAS-001001` aman dan tetap ada.
- Mengubah tag yang sudah dibuat hanya Super Admin; histori & audit dibuat otomatis dalam transaksi yang sama.

## Perubahan terhadap v3.1
- Menu paket/subscription/billing tidak ditampilkan; URL lama diarahkan ke Organization.
- Trigger limit aset SaaS lama dilepaskan. Kuota undangan user dari UI tidak dipakai.
- Semua tabel dan data **dipertahankan** agar upgrade aman. Schema organisasi lama tetap memuat beberapa kolom legacy namun tidak digunakan.
- RLS karyawan dipersempit: employee hanya aset dan request miliknya, dokumen/inventory/vendor/maintenance tetap untuk admin.

## Konsekuensi dan pengujian
- Jika user employee belum dihubungkan ke Employee Master, **Aset Saya** kosong sampai dihubungkan.
- BAST adalah dokumen printable berbasis browser, bukan tanda tangan digital resmi.
- Jangan menggunakan data demo di tenant yang berisi data nyata.
- Setelah migration: jalankan query read-only `docs/VERIFY_AFTER_MIGRATION.sql`, lalu uji Asset Add (auto/manual), duplicate tag, Edit Tag + audit, Assign → BAST, Return, employee visibility, report, import/export, dan backup.
- Untuk deployment produksi, verifikasi SSL, email undangan, backup & recovery, serta RLS dengan dua akun berbeda.
