# 12 · Nama, layar muat, target sentuh, dan jeda gerakan

## Tujuan
Perbaiki empat temuan HIGH dari `anti-slop/audit-001-2026-12-23.md`.

## Di luar scope
Temuan 5 sampai 13 di audit. Signature menulis sendiri tetap di issue 07, Jam tetap di issue 08.

## Kriteria selesai
- [x] Kamar menampilkan logo R, nama lengkap (`h1`), dan subjudul di HUD; halaman punya satu `main`
- [x] Selama Kamar dimuat tampil "Lighting the lanterns…"; kalau berkas Kamar gagal diunduh, Daftar tampil dengan catatan
- [x] Label, Close, CV, dan tombol ikon punya area sentuh minimal 44px
- [x] Denyut Label berhenti setelah 3 kali; gerakan Latar bisa dijeda dan dilanjutkan

## Catatan
Sesi 2026-12-23, diputuskan Raditya.

**Keputusan**
- HUD memakai nama teks, bukan signature, supaya perekrut langsung bisa membacanya.
- Denyut Label 3 kali; Latar tetap bergerak dengan tombol jeda.
- Nama komponen `Bingkai` (pembungkus Kamar, bukan bingkai jendela) dan `TombolJeda` disetujui.

**Seam** (Playwright, tanpa tes unit)
1. `/`: `h1` berisi nama, satu `main`.
2. Teks muat tampil sebelum Kamar siap dan hilang sesudahnya.
3. Berkas Kamar gagal diunduh: Daftar tampil dengan catatan khusus.
4. Area sentuh minimal 44px.
5. Denyut Label berhenti; gerakan Latar berhenti dan jalan lagi lewat tombol.

**Implementasi**
- `Bingkai.tsx` membungkus Kamar: `main`, HUD, dan tirai muat. Dirender juga di server, jadi nama tampil sebelum JS Kamar datang. Halaman `/#daftar` dan browser tanpa WebGL sempat menampilkan Bingkai sebelum Daftar.
- HUD punya latar sendiri karena Kamar yang diperbesar lewat di belakangnya. Klik dan seret tembus ke Kamar.
- HUD dan tombol jeda disembunyikan di HP (≤720px) saat Sheet terbuka; tanpa itu Label Benda yang difokus tertutup.
- Denyut mulai setelah Kamar siap, 3 × 1,6 detik (prototipe 1,8). Dengan 1,8 totalnya 5,4 detik, melewati batas 5 detik untuk gerakan tanpa tombol jeda.
- Label tetap setinggi 32px dengan area sentuh 44px. Tombol lain dibesarkan dari 40px ke 44px.
- Tombol jeda ada setelah Label di urutan Tab dan tidak dirender saat reduced motion, karena Latar sudah diam.
- Baseline `kamar-*`, `fokus-*`, dan `daftar` diperbarui. Batas waktu screenshot `kamar-*` dinaikkan ke 15 detik (sama dengan `fokus-*`), karena 5 detik tidak cukup untuk membuat ulang baseline di WebGL software.
- Jendela mendatar yang pendek: HUD dirampingkan supaya tidak menutupi Label Skills. Sampai 1100px (tinggi ≤900px) logonya mengecil; sampai 1020px (tinggi ≤800px) dan di HP mendatar hanya logo kecil dan nama. Rentang 1020px ke bawah baru ditemukan setelah PR #11 live.
- Belum bersih: lebar 568px mendatar (iPhone SE 2016), HUD masih menimpa sebagian Label Skills.
- Label dan tombol jeda disembunyikan sampai Kamar siap, supaya tidak bisa difokus di balik tirai.
- Belum ditangani: kalau berkas Kamar terunduh tetapi penyiapan WebGL tidak pernah selesai, tirai muat tetap tampil.
- Verifikasi 2026-12-23: Playwright 104 lulus (`--workers=1`), Vitest 104 lulus, lint dan typecheck lulus.
- Verifikasi perbaikan HUD 2026-12-23: 109 tes Playwright lulus. Dengan `--workers=2`, 8 di antaranya kehabisan waktu; diulang dengan `--workers=1` dan lulus. Pakai `--workers=1` untuk suite penuh.
