# Upgrade khusus foto karyawan — AssetFlow v3.6

**Wajib:** sebelumnya gunakan v3.5 dan migrasi 006 sudah berhasil. Jangan menjalankan ulang migrasi 001–006.

## Tahapan aman

1. Backup Supabase (database dan `asset-files` Storage) dan simpan folder v3.5.
2. Pastikan project Supabase yang benar dipilih. Login dan master data karyawan harus sudah berfungsi.
3. Copy seluruh SQL `supabase/migrations/007_employee_photos.sql` ke Supabase SQL Editor, jalankan satu kali.
4. Jalankan `docs/VERIFY_V36.sql` sebagai verifikasi baca-saja.
5. Extract folder v3.6 ke folder baru. Salin `.env.local` dari v3.5, jangan unggah secret ke GitHub.
6. Jalankan `npm install`, `npm run validate`, `npm run typecheck`, `npm run build`, `npm run dev`.
7. Masuk ke menu Karyawan; lakukan checklist di `docs/UAT_V36.md`.

## Jika muncul masalah

- `column employees.photo_path does not exist`: 007 belum sukses atau terpasang di project Supabase yang salah.
- `new row violates row-level security policy`: akun login bukan IT Admin atau path/organisasi tidak cocok; jangan matikan RLS.
- `The resource already exists`: periksa Storage dan retry melalui UI; jangan gunakan path statis pada foto.
- Sukses simpan employee tapi foto gagal: buka Edit karyawan dan upload ulang. Hindari membuat row duplikat.
- Foto tidak terlihat: cek izin akses foto dengan akun IT Admin, cek `asset-files` private bucket, dan pastikan `photo_path` terisi.

**Batasan:** tidak mengubah foto profil di Supabase Auth; foto disimpan pada master karyawan. Jika akun pengguna terhubung ke employee, kolom `photo_path` tetap berada di `public.employees`.
