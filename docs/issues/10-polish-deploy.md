# 10 · Polish dan deploy

## Tujuan
Fallback tanpa WebGL, reduced motion, performa, deploy produksi di Vercel.

## Di luar scope
Tidak ada fitur baru.

## Kriteria selesai
- [x] Daftar muncul otomatis tanpa WebGL
- [x] Lighthouse performa ≥ 80 di desktop
- [x] Deploy produksi berjalan dan link dipasang di profil LinkedIn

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
- Audit SEO yang gagal: meta description belum ada.

**Seam F4b**
- Playwright `e2e/fallback.spec.ts`: `/#daftar` dengan WebGL menampilkan Daftar tanpa catatan dan tanpa canvas; pindah hash dan Back tanpa muat ulang.
- Playwright `e2e/home.spec.ts`: favicon SVG 200. `e2e/kamar.spec.ts`: `/` tanpa meta robots.
- Tes Kamar yang lama kini membuka `/`; tes Daftar membuka `/list`. Baseline screenshot tidak berubah.

**Perbaikan performa F4b** (diukur Raditya di laptopnya, performa: production 65, setelah langkah 1 di localhost 70–75)
Laporan Lighthouse: LCP, FCP, CLS hijau; yang menahan hanya TBT 930 ms, dari dua task 402 dan 460 ms.
1. Shader dikompilasi dengan `gl.compileAsync`; `frameloop` baru `always` setelah siap. Sebelumnya 10 program dikompilasi serentak di frame pertama dan menahan thread utama.
2. `PasangBertahap` (`Persiapan.tsx`) memasang isi Kamar satu komponen per transisi React, bukan sekaligus.
3. `Persiapan` memunculkan 20 mesh per frame di kanvas tersembunyi, karena frame pertama tiap mesh mengirim geometri dan teksturnya ke GPU. Kanvas ditampilkan setelah semua mesh tergambar, dan `data-kamar-siap` dipasang saat itu (menggantikan `TandaSiap`).
- Di container dengan CPU 3x lebih lambat dan draw call dikosongkan: TBT 564 ms setelah langkah 1, 245–282 ms setelah langkah 2 dan 3.
- Skor akhir di laptop Raditya (localhost, 3 kali): desktop 86, 83, 82 (tengah 83); mobile 53, 53, 53 (di luar kriteria).

Sesi preview link (2026-12-23): meta description dan gambar Open Graph.

**Keputusan preview link**
- Semua metadata dipasang di `src/app/layout.tsx`, jadi `/list` mendapat preview yang sama. `<title>` tetap `Raditxt`; `og:title` memakai `profil.nama`.
- `metadataBase` ditulis langsung `https://raditxt.vercel.app`, tanpa env var. Di preview Vercel, Next.js mengabaikannya khusus untuk gambar dari konvensi file: `og:image` menunjuk ke alamat preview, sedangkan `og:url` tetap ke production.
- Gambar memakai konvensi file Next.js: `opengraph-image.png` (1200×630) dan `opengraph-image.alt.txt`. `openGraph.images` sengaja kosong karena akan menimpa file itu.
- Tag Twitter tidak ditulis; Next.js mengisinya dari data Open Graph.

**Seam preview link**
- Playwright `e2e/home.spec.ts` terhadap `/`: meta description; `og:title`, `og:description`, `og:url`; `og:image` absolut di production, 1200×630, punya alt; file gambar 200 `image/png`. Untuk yang terakhir hanya path dan query yang diminta ke server lokal, supaya yang diuji bukan situs live.
