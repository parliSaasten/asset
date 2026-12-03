# UAT AssetFlow v3.5 — Employee UI + Asset CRUD + Photo

Test menggunakan account Super Admin/IT Admin pada tenant test, setelah migration 006. Cek hasil di Supabase setelah refresh. Jangan gunakan data inventaris resmi untuk pengujian destruktif.

| Test | Steps | Expected |
|---|---|---|
| EMP-01 | Buka Karyawan pada dark mode dan resize browser ke desktop/tablet/mobile | Seluruh filter mengikuti warna dark; tidak ada putih menyilaukan; tabel scroll horizontal di mobile |
| EMP-02 | Tekan Tambah Karyawan | Modal di tengah layar, fields terlihat dan valid; data muncul setelah simpan |
| EMP-03 | Tekan Edit pada baris karyawan | Form modal, bukan inline di tabel; edit tersimpan setelah refresh |
| EMP-04 | Search, department filter, status filter, sort | Angka hasil dan daftar sesuai filter |
| EMP-05 | Pilih karyawan aktif tanpa asset, Arsipkan | Karyawan masuk status Arsip; histori lama utuh |
| EMP-06 | Arsipkan karyawan dengan asset assigned | Ditolak dengan pesan; data tetap aktif |
| AST-01 | Tambah Aset tanpa foto | Aset tersimpan, detail/edit dapat dibuka |
| AST-02 | Tambah Aset dengan JPG ≤4 MB | Preview muncul; setelah save foto terlihat di detail dan daftar |
| AST-03 | Tambah Aset dengan WebP ≤4 MB | Foto berhasil setelah bucket migration 006 |
| AST-04 | Tambah Aset dengan file >4 MB | Ditolak dengan pesan dan tidak upload file |
| AST-05 | Edit Aset & pilih foto baru | Field master diperbarui dan foto baru muncul setelah refresh |
| AST-06 | Edit Aset tanpa foto baru | Master data tersimpan, foto sebelumnya tidak hilang |
| AST-07 | Aset Available → Arsipkan | Aset hilang dari daftar aktif dan terlihat lewat filter Diarsipkan; history tidak dihapus |
| AST-08 | Aset archived → Pulihkan | Aset kembali ke daftar aktif; audit log mencatat restore |
| AST-09 | Aset Assigned / Maintenance → Arsipkan | Tidak tersedia atau ditolak; assignment/history tetap ada |
| AST-10 | Login Viewer, akses data admin lewat URL/API manual | Ditolak oleh server/database RLS |

**Jika foto gagal:** periksa pesan terminal saat `npm run dev`, bucket `asset-files`, policy `storage.objects`, response Storage API, dan hasil query `SELECT image_path FROM public.assets WHERE id='...'` (jangan bagikan file/key privat).

**Jika muncul PostgreSQL 42703:** migration 006 belum diterapkan di project Supabase yang digunakan aplikasi.
