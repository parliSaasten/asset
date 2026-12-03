# Acceptance Test — AssetFlow v3.3 Internal

Gunakan data percobaan. Jalankan pada staging dahulu, bukan langsung data kantor produksi.

## Persiapan

- [ ] Supabase migration 001–004 berhasil dan `VERIFY_V33.sql` menampilkan semua tabel baru.
- [ ] Login akun Super Admin lama berhasil tanpa perubahan password.
- [ ] Aset & karyawan v3.2 masih ada; Asset Tag lama tidak berubah.
- [ ] Sidebar admin menampilkan Overview, Operasional, Master Data collapsible, Kontrol & Laporan.

## IT Admin

- [ ] Tambah kategori, lalu kategori muncul pada form Tambah Aset.
- [ ] Buat aset otomatis dan manual; refresh browser keduanya tetap ada.
- [ ] Assign aset ke employee A, cek assignment history dan BAST.
- [ ] Transfer ke employee B: aset berpindah, assignment A memiliki returned_at, assignment B aktif.
- [ ] Return aset; status kembali Available atau Maintenance sesuai kondisinya.
- [ ] Stock opname: buat sesi, cek Asset Tag, lihat status matched/attention, ubah kondisi fisik, temuan tetap tercatat.
- [ ] Stock opname: submit tag salah ditolak, asset lain tenant ditolak, sesi completed tidak menerima pemeriksaan baru.
- [ ] Mulai offboarding employee yang memegang aset: tombol finalisasi tidak bisa dipakai.
- [ ] Return/transfer seluruh aset employee, lalu Super Admin dapat finalisasi offboarding.
- [ ] Employee menjadi nonaktif dan akun terkait tidak dapat mengakses aplikasi.
- [ ] Admin membuka laporan kerusakan, ubah status menjadi Dalam Penanganan / Selesai.
- [ ] Import/export CSV, Audit Log, Reports, dan QR/BAST tidak regress.

## Karyawan

- [ ] Hubungkan akun login Employee ke `employees` lewat User & Access.
- [ ] Employee login diarahkan ke Beranda Saya; hanya melihat aset miliknya.
- [ ] Request atas nama diri sendiri tersimpan, tidak dapat meminta atas nama employee lain.
- [ ] Laporkan masalah atas asetnya, kemudian muncul pada menu IT Admin.
- [ ] Employee tidak dapat membaca `/stock-opname`, `/offboarding`, `/categories`, `/settings/users` walaupun URL diketik langsung.
- [ ] Employee tidak dapat mengakses aset atau issue milik karyawan lain lewat Supabase API langsung (uji RLS).

## Responsiveness / visual

- [ ] Desktop 1440 px: sidebar dan form stabil, tidak terpotong.
- [ ] Tablet 820 px: mobile drawer berfungsi; table scrollable bila diperlukan.
- [ ] HP 390 px: bottom navigation, card/form satu kolom, tidak ada tombol off-screen.
- [ ] Dark mode: kontras teks, border, active state dan toast terbaca.

## Release gates yang tidak otomatis diuji oleh source validator

- [ ] `npm run typecheck` dan `npm run build` berhasil pada mesin deployment.
- [ ] Monitoring, backup/restore, HTTPS, email invitation, dan access audit aktif.
- [ ] Browser E2E dengan dua role dan pengujian RLS Supabase lulus.
- [ ] Review SQL/RPC transaction & permission oleh technical reviewer.
