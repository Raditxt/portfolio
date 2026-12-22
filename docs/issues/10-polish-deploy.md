# 10 · Polish dan deploy

## Tujuan
Fallback tanpa WebGL, reduced motion, performa, deploy produksi di Vercel.

## Di luar scope
Tidak ada fitur baru.

## Kriteria selesai
- [x] Daftar muncul otomatis tanpa WebGL
- [ ] Lighthouse performa ≥ 80 di desktop
- [ ] Deploy produksi berjalan dan link dibagikan ke LinkedIn

## Catatan
Isi saat grilling: keputusan, asumsi, dan seam yang disepakati.

Sesi F4a (2026-12-15): deteksi WebGL, fallback, reduced motion.

**Keputusan F4a**
- `adaWebGL(buatKanvas)` di `src/kamar/webgl.ts` mengecek WebGL 2 saja, karena three sejak r163 menolak WebGL 1. Konteks uji dilepas (`WEBGL_lose_context`) supaya tidak memakan jatah konteks Canvas Kamar.
- `KamarMuat` memanggilnya sekali per halaman lewat `useSyncExternalStore` (server: kosong). Tanpa WebGL: `<Daftar catatan={profil.catatanDaftar} />`. Fallback ada di `/kamar` karena Kamar masih di sana sampai deploy memindahkannya ke `/`. `/list` tetap 200 tanpa catatan.
- Reduced motion: `useGerakKurang()` (matchMedia + listener `change`) menggantikan `matchMedia` per frame di BendaInteraktif dan FokusKamera; OrbitControls tanpa damping saat reduced motion. Animasi CSS Latar, Label, dan Sheet sudah menghormatinya sejak sebelumnya (Latar: di-pause, bukan dihapus).
- Hash `#daftar` dari spec belum dibuat (di luar catatan task F4a).

**Seam F4a**
- Vitest `src/kamar/webgl.test.ts`: webgl2 ada, null, hanya WebGL 1, getContext melempar, membuat kanvas melempar, konteks uji dilepas.
- Playwright `e2e/fallback.spec.ts`: `getContext` webgl dibuat null lewat `addInitScript`; `/kamar` menampilkan Daftar + catatan tanpa canvas; `/list` 200 tanpa catatan; dengan WebGL `/kamar` menampilkan Kamar tanpa catatan.

Sesi F4b (2026-12-22): Kamar di `/`, hash `#daftar`, favicon sementara, Lighthouse.

**Keputusan F4b**
- Kamar pindah dari `/kamar` ke `/` dan boleh diindeks. Route `/kamar` dihapus (tidak pernah ditautkan, noindex). `/list` tetap Daftar.
- `/#daftar` menampilkan Daftar walau WebGL ada, tanpa catatan fallback karena catatannya tidak benar di sana. Tanpa WebGL catatan tetap tampil, dengan atau tanpa hash. `KamarMuat` mendengar `hashchange`, jadi tombol Back kembali ke Kamar tanpa muat ulang.
- Favicon sementara `src/app/icon.svg`: path logo R "Goresan" dan tebal garis dari prototipe, obsidian di kotak gold. Dipotong sedikit lebih rapat dari kotak 240 supaya terbaca di 16px. Diganti saat maskot chibi jadi.

**Lighthouse F4b** (13.9.1, build production lokal di container tanpa GPU)
- `/list`: performa 100 di desktop dan mobile.
- `/` desktop: 57 dengan WebGL software (satu frame sekitar 200 ms, semuanya terhitung TBT). Dengan draw call WebGL dikosongkan: 96 dan 97, TBT 130–140 ms. Angka ini batas atas, bukan pengganti pengukuran di GPU asli.
- `/` mobile dengan draw call dikosongkan: 60, TBT 1.010 ms (di luar kriteria).
- Kriteria performa dicentang setelah diukur di Chrome dengan GPU di production.
- Audit SEO yang gagal: meta description belum ada.

**Seam F4b**
- Playwright `e2e/fallback.spec.ts`: `/#daftar` dengan WebGL menampilkan Daftar tanpa catatan dan tanpa canvas; pindah hash dan Back tanpa muat ulang.
- Playwright `e2e/home.spec.ts`: favicon SVG 200. `e2e/kamar.spec.ts`: `/` tanpa meta robots.
- Tes Kamar yang lama kini membuka `/`; tes Daftar membuka `/list`. Baseline screenshot tidak berubah.
