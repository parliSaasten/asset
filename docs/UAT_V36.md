# UAT v3.6 — Foto Karyawan

Jalankan pada user Super Admin atau IT Asset Admin (bukan akun karyawan biasa).

- [ ] Tambah karyawan TANPA foto → berhasil, avatar inisial.
- [ ] Tambah karyawan DENGAN JPEG <4 MB → berhasil, foto muncul di tabel setelah refresh.
- [ ] Edit karyawan → foto lama muncul dalam modal.
- [ ] Ganti foto ke PNG/WebP <4 MB → berhasil, foto terbaru muncul setelah refresh.
- [ ] Edit hanya nama/jabatan → foto tidak berubah.
- [ ] Hapus foto dari Edit → avatar kembali menjadi inisial setelah refresh.
- [ ] Pilih foto >4 MB, PDF atau file palsu → UI menolak; server tetap memvalidasi MIME dan signature byte.
- [ ] Cek tanpa login → endpoint foto mengembalikan 401; user non-admin tidak dapat membuka foto karyawan lain.
- [ ] Cek employee milik tenant/organisasi lain → endpoint foto mengembalikan 404.
- [ ] Simulasikan kegagalan Storage upload → data employee tidak hilang, muncul peringatan unggah ulang.
- [ ] Pastikan asset, assignment, dan history sebelumnya tetap ada.

**Data privacy:** foto profil karyawan termasuk data pribadi. Batasi akses berdasarkan peran IT, tidak unggah foto nyata tanpa izin internal dan kebijakan retensi yang berlaku.
