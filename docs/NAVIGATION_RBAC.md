# Navigasi internal dan hak akses

## Sidebar IT Admin

| Grup | Menu | Kegunaan |
|---|---|---|
| Overview | Dashboard | Ringkasan kesehatan aset dan permintaan |
| Operasional Aset | Aset Kantor | Register, edit, QR label, pencarian |
| Operasional Aset | Serah Terima Aset | Assignment, return, transfer, BAST |
| Operasional Aset | Permintaan Aset | Review, approve, fulfill |
| Operasional Aset | Perbaikan & Perawatan | Maintenance ticket |
| Operasional Aset | Stock Opname | Pemeriksaan fisik dan temuan selisih |
| Operasional Aset | Stok Perlengkapan | Consumables dan stok minimum |
| Operasional Aset | Laporan Kerusakan | Triase masalah dari karyawan |
| Master Data (collapsible) | Karyawan | Direktori employee dan kepemilikan |
| Master Data | Departemen | Statistik dari employee master |
| Master Data | Lokasi Aset | Office, gudang, remote |
| Master Data | Kategori Aset | Jenis asset |
| Master Data | Vendor | Supplier/servis |
| Kontrol & Laporan | Offboarding Karyawan | Kelengkapan return saat exit |
| Kontrol & Laporan | Laporan | Analitik inventory |
| Kontrol & Laporan | Riwayat Aktivitas | Audit (Super Admin) |
| Kontrol & Laporan | Pengaturan | Nomor aset dan pengguna (Super Admin) |

## Sidebar Employee

Beranda Saya, Aset Saya, Permintaan Saya, Laporkan Kerusakan, Profil Saya. Tidak ada kontrol finance, vendor, stock opname, atau user management.

## Role matrix

| Fitur | Super Admin | Asset Admin | Employee |
|---|---:|---:|---:|
| Master asset & assignment | Read/Write | Read/Write | Hanya asset milik sendiri |
| Request asset | Review + request | Review + request | Request untuk diri sendiri |
| Maintenance | Read/Write | Read/Write | Tidak |
| Laporan kerusakan | Semua + update | Semua + update | Buat/baca laporan sendiri |
| Stock opname | Read/Write | Read/Write | Tidak |
| Master data | Read/Write | Read/Write | Profil diri sendiri |
| Offboarding (mulai/checklist) | Ya | Ya | Tidak |
| Offboarding (final + nonaktifkan user) | Ya | Tidak | Tidak |
| Audit & setting | Ya | Tidak | Tidak |

**Keamanan:** setiap server action mengecek role; tabel baru memiliki RLS berdasar organization_id dan employee_id. Sembunyikan menu bukan mekanisme keamanan tunggal. Untuk environment internal perusahaan, matikan public self-signup.
