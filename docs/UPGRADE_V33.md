# Upgrade AssetFlow v3.2 → v3.3

**Project penuh, non-destruktif.** Database existing tidak diganti, username/password tidak di-reset.

## Langkah aman

1. Simpan backup Supabase dan copy folder v3.2 sebagai rollback. Pastikan backup dapat dipulihkan.
2. Jangan jalankan 001/002/003 lagi pada proyek yang sudah memiliki data dan ketiga migrasi tersebut.
3. Jalankan migration **004_internal_operations.sql** setelah melakukan uji pada staging. Script memakai transaksi `BEGIN ... COMMIT`.
4. Jalankan `docs/VERIFY_V33.sql` untuk memeriksa keberadaan tabel/function dan status RLS.
5. Copy `.env.local` v3.2 → v3.3; `ASSETFLOW_DEMO_MODE=false`, `ASSETFLOW_ALLOW_SELF_SIGNUP=false`.
6. `npm install`, `npm run validate`, `npm run typecheck`, `npm run build`, `npm run dev`.
7. Cek `/dashboard` (IT), `/assets` (data lama), `/stock-opname`, `/categories`, `/offboarding`, `/issues`, lalu `/my-dashboard` menggunakan user role Employee yang terhubung ke employee master.
8. Uji transfer dan offboarding **hanya dengan record pengujian**, bukan asset/karyawan aktif sungguhan.

## Migrasi 004 menambahkan

- `stocktake_sessions`: satu sesi/verifikasi periodik
- `stocktake_checks`: pemeriksaan tiap Asset Tag, terproteksi unique per sesi
- `employee_offboarding`: daftar exit checklist
- `asset_issue_reports`: laporan gangguan dari karyawan
- RPC: `record_stocktake_check`, `complete_stocktake`, `transfer_asset`, `complete_employee_offboarding`, `update_internal_issue_status`
- Policy RLS role/organization dan validasi relasi untuk tabel baru.

Tidak ada tabel v3.2 yang dihapus/di-truncate. Status dan Asset Tag yang sudah tersimpan tetap utuh.

## Troubleshooting

- `42P01` tabel baru tidak ada → migration 004 belum dijalankan/berhasil.
- `42883` function RPC tidak ada → migration 004 belum sukses/REST schema cache belum refresh.
- `42501` permission denied → periksa role profile, organization_id, dan RLS.
- `42703` kolom asset_number_mode tidak ada → migrasi 003 belum berhasil; tangani 003 terlebih dahulu, jangan memaksa 004.
- Error di browser berupa `Something went wrong` → lihat terminal Next.js untuk pesan Supabase yang lengkap; jangan menebak perbaikannya.
- UI masih versi lama → pastikan folder Next.js v3.2 sudah dihentikan sebelum `npm run dev` v3.3.

## Rollback

Jika v3.3 gagal, hentikan server v3.3 dan jalankan folder v3.2 lagi. Migration 004 bersifat tambahan sehingga tabel existing v3.2 tetap ada. **Jangan drop tabel v3.3 sebagai langkah rollback spontan**; catatan baru pada modul v3.3 akan hilang. Gunakan prosedur pemulihan Supabase bila diperlukan.
