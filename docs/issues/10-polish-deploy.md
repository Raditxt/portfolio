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
