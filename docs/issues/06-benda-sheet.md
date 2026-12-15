# 06 · Benda interaktif dan Sheet

## Tujuan
Label di atas Benda, hover mengangkat Benda, klik membuka Sheet Section yang benar.

## Di luar scope
Belum ada animasi intro atau siklus waktu.

## Kriteria selesai
- [x] Klik kelima Label dan kelima Benda membuka Section yang benar
- [x] Escape dan tombol tutup menutup Sheet
- [x] Sheet dari samping di desktop, dari bawah di HP
- [x] E2E mengklik kelima Benda

## Catatan (grilling 30 Nov 2026, Lead + Raditya)
**Masalah:** recruiter membuka `/` dan harus sampai ke Project/Kontak dalam
beberapa detik tanpa belajar cara "main". Label selalu terlihat.

**Pembagian sesi:**
- s1: Label, hover angkat, klik Label/Benda → Sheet, tutup, e2e.
- s2: fokus/zoom kamera + offset view (FOCUS, zoom 1.9/1.5, offX 210 dari
  prototipe) dan kick (lompat saat klik).

**Keputusan:**
1. Label = `<Html>` drei (deep import `@react-three/drei/core/Html`), tanpa
   occlusion, posisi dari `HOT` prototipe. Isinya `<button>` dengan nama
   aksesibel bahasa Inggris (mis. "Open Projects"). Urutan Tab = `ORDER`.
2. Sheet dibangun sendiri tanpa library, memakai `<dialog>` native yang dibuka
   dengan `.show()` (non-modal; Kamar tetap bisa diputar). `aria-labelledby` →
   `<h2>`, eyebrow "<Benda> · <Section>". Tombol tutup `<button aria-label="Close">`.
   CSS disalin dari `.sheet` prototipe: samping 420px di desktop, bottom sheet
   ≤720px (max-height 64%, handle), tanpa transisi saat prefers-reduced-motion.
3. Tutup: Escape (ditangani sendiri), tombol Close, klik area kosong di canvas.
   Fokus kembali ke Label asal. Klik Benda lain saat Sheet terbuka = ganti isi.
4. Input: hover angkat hanya `pointerType === 'mouse'`, tinggi/durasi dari
   prototipe. Seret > 6 px = putar, bukan klik.
5. Isi Sheet: `Daftar.tsx` dipecah jadi komponen per Section, dipakai Daftar
   dan Sheet. `/list` tidak boleh berubah (dijaga e2e/daftar.spec.ts).
6. aria-label canvas ditulis ulang dalam bahasa Inggris (prototipe masih ID).

**Seam tes:**
- Vitest (src/kamar, tanpa React/three): pemetaan Benda → Section, ambang
  seret 6 px.
- E2E: Label via `getByRole('button', { name })`, Sheet via
  `getByRole('dialog')`. Klik Benda di canvas lewat koordinat layar tetap per
  viewport (1280×720 dan Pixel 7) di fixture e2e. Kamera deterministik karena
  belum ada intro. Fixture diperbarui di s2.

**File yang boleh diubah:** src/components/Kamar/*, src/kamar/*,
src/components/Daftar/* (pemecahan per Section), e2e/*, docs/issues/06-benda-sheet.md.

**Ditunda:** deep link `/?s=project` → usulan untuk issue 10. Fokus kamera dan
kick → s2. Motes dan temuan code-review 05b tetap di luar issue ini.

**Asumsi:** tes perangkat cukup desktop + tablet (keputusan final 30 Nov).

### Keputusan tambahan 30 Nov
Kalau berbeda dengan teks di atas, bagian ini yang berlaku.

**Koreksi:**
1. Path deep import yang benar: `@react-three/drei/web/Html` (`core/Html` tidak ada
   di drei yang terpasang).
2. Sesi ini dan e2e-nya memakai `/kamar`. `/` masih Daftar sampai issue 10.

**Keputusan:**
- **A (A3).** Label ditambatkan dengan tepi BAWAH-nya di titik HOT
  (`translate(-50%, calc(-100% - 4px))`), bukan di tengah. Berlaku untuk semua Label,
  tanpa kasus khusus. Ukur ulang di Pixel 7 dan 1280×720. Kalau masih ada yang
  bertumpuk atau terpotong, tambahkan offset layar per Benda sebagai DATA di satu tabel
  di `src/kamar/benda.ts` (bukan di CSS), lalu laporkan angkanya beserta screenshot.
  Kelima Benda tetap wajib bisa diklik di kedua viewport.
  Ditolak: A1 (offset CSS per Label, terikat ke kamera dan rapuh begitu kamera berubah
  di s2) dan A2 (e2e Pixel 7 hanya 4 Benda, kriteria tidak terpenuhi).
- **B.** Tanpa duplikasi judul: eyebrow = nama Benda saja ("Laptop"), `<h2>` = judul
  Section ("Projects").
- **C.** Nama Benda di UI berbahasa Inggris: Window, Expedition map, Laptop,
  Grimoire shelf, Phone. Kode tetap pakai nama glosarium.
- **D.** Benda terangkat 0,12 saat hover dan saat Sheet-nya terbuka, Label emas, tanpa
  emissive, tanpa redup.

### Urutan kerja F3 s1
Satu per satu.
1. Sebutkan asumsimu dan file yang akan disentuh. Tunggu "ok" dari Raditya.
2. TDD: pemetaan Benda → Section, lalu ambang seret.
3. Pecah Daftar per Section; jalankan e2e/daftar.spec.ts (harus tetap hijau).
4. Label (`<Html>`) + hover angkat.
5. Sheet `<dialog>` + buka/tutup + ganti isi + fokus kembali.
6. Picking di canvas (klik Benda, klik kosong menutup).
7. E2E: klik 5 Label dan 5 Benda (desktop + Pixel 7), Escape, tombol Close,
   Sheet samping vs bawah. Update screenshot baseline hanya kalau Label
   memang sengaja mengubahnya, dan sebutkan.
8. `npm test`, `npm run e2e`, `npm run lint`, `npm run typecheck` lulus.
9. code-review, lalu tulis "Handoff F3 s1 → s2" di akhir issue 06: status,
   ringkasan, ukuran chunk Kamar sebelum/sesudah, yang ditunda, langkah
   Raditya berikutnya. Kriteria issue 06 dicentang hanya yang sudah lulus.

### Asumsi yang disetujui 30 Nov
- Lerp angkat 0,15 per frame di prototipe dibuat setara 60 fps: `1 − 0.85^(dt·60)`.
  Tanpa ini, di tablet 90 Hz geraknya lebih cepat. Dengan reduced motion, Benda
  langsung pindah.
- "Hanya mouse" berlaku untuk hover. Angkat saat Sheet terbuka juga berlaku untuk sentuh.
- Event pointer dari Label dihentikan, supaya klik Label tidak ikut memutar kamera atau
  mengenai Benda di bawahnya.
- Sama seperti prototipe, Dekorasi tidak menghalangi klik Benda.
- Ambang seret dihitung di `pointerup`: jarak > 6 px berarti putar, tepat 6 px masih klik.
- Saat Sheet terbuka, fokus pindah ke Close. Saat ditutup, fokus kembali ke Label
  Section terakhir, juga kalau dibuka lewat klik Benda.
- Escape berlaku dari mana pun fokus berada.
- Baseline `kamar-desktop` dan `kamar-hp` akan berubah karena Label. Animasi ping di
  titik Label tetap ada dan mati saat reduced motion.
- Tes batas putar membandingkan screenshot identik, jadi dijalankan dengan reduced
  motion. Isi tesnya tidak diubah.

### Seam yang disetujui 30 Nov
- Vitest (`src/kamar`): `sectionDariBenda(benda)` dan `adalahSeret(awal, akhir)`.
- E2E: seperti di "Seam tes" di atas.

### File yang disentuh (disetujui 30 Nov)
- **Baru:**
  - `src/kamar/benda.ts`, `benda.test.ts`, `seret.ts`, `seret.test.ts`
  - `src/components/Kamar/BendaInteraktif.tsx`, `Label.tsx`, `Sheet.tsx`, dan CSS module-nya
  - `src/components/Daftar/Isi*.tsx` (lima Section, `Chips`, dan pemilihnya)
  - `e2e/benda.spec.ts`, `e2e/fixture-benda.ts`
- **Diubah:**
  - `src/components/Kamar/Kamar.tsx`
  - `src/components/Daftar/Daftar.tsx`, `Ikon.tsx` (tambah ikon `close` dari prototipe)
  - `e2e/kamar.spec.ts` (reduced motion), baseline `kamar-desktop` dan `kamar-hp`
  - `docs/issues/06-benda-sheet.md`
- Kelima komponen Benda dibungkus dari `Kamar.tsx`, jadi isinya tidak disentuh.

### Skill dan code-review
- `andrej-karpathy-skills:karpathy-guidelines`, sepanjang sesi.
- `mattpocock-skills:tdd`, untuk logika murni di `src/kamar`.
- `mattpocock-skills:diagnosing-bugs`, hanya kalau buntu (raycast/e2e flaky).
- `mattpocock-skills:code-review` sebelum handoff, titik awal `c0488b1`
  (merge PR #2, pangkal branch ini), axis Spec = issue 06.

## Handoff F3 s1 → s2 (2026-11-30)

**Status:** s1 selesai di branch `feat/06-benda-sheet`, belum di-commit. `npm test` (44), `npm run e2e` (48), lint, dan typecheck lulus. Keempat kriteria tercentang, diverifikasi di `/kamar`.

**Ringkasan:**
- `src/kamar/benda.ts` (nama, Section, HOT, offset Label) dan `seret.ts`, lewat TDD.
- Daftar dipecah per Section. `e2e/daftar.spec.ts` dan screenshot-nya tidak berubah.
- `BendaInteraktif` (angkat dan Label), `Picking` (pointer di canvas → Benda), `Sheet`.
- Klik canvas diproses di `click`; ambangnya tetap dihitung di `pointerup`. Di layar sentuh, `click` datang sesudah `pointerup` dan akan mengenai Sheet yang baru muncul di bawah jari.
- `<Html>` diberi `portal` tetap. Tanpa itu Label pertama (About) kosong di build production.
- Label hanya menghentikan `pointerdown` dan `click`, bukan semua event pointer (menyempitkan asumsi 30 Nov). OrbitControls mendengar move dan up di `document`; kalau ikut dihentikan, Kamar terus berputar setelah seret dilepas di atas Label.

**Offset Label (keputusan A, data di `benda.ts`):** Sesudah tambatan tepi bawah, Contact dan Projects masih bertumpuk (12,8×6,1 px di desktop, 55,6×20,4 px di Pixel 7) dan Experience terpotong 5,7 px di Pixel 7.

| Benda | Offset layar (px) |
|---|---|
| Laptop (Projects) | +14, −24 |
| Peta ekspedisi (Experience) | +14, 0 |
| Lainnya | 0, 0 |

Screenshot: baseline baru `kamar-desktop` dan `kamar-hp`. Dibanding baseline lama, 0 piksel di luar area Label yang berbeda (ambang 20/255). Yang diukur hanya 1280×720 dan Pixel 7 di kamera HOME; saat Kamar diputar atau di layar lebih sempit, Label bisa bertumpuk lagi.

**Ukuran chunk Kamar (byte, gzip):**

| Chunk | Sebelum | Sesudah |
|---|---|---|
| Kode Kamar | 51.578 (16.669) | 73.290 (24.234) |
| three / R3F | 912.509 (239.315) | 912.509 (239.315) |

Kenaikan termasuk konten Section dan komponen Daftar yang kini ikut di chunk Kamar.

**Ditunda ke s2:** fokus/zoom kamera, offset view, kick. `e2e/fixture-benda.ts` harus diperbarui begitu kamera berubah.
- Di Pixel 7 Sheet (64%) menutupi Benda lain selama belum ada offset view, jadi e2e ganti isi di HP memakai Label Skills, bukan klik Benda.
- Temuan kecil code-review (daftar "belum diperbaiki" dan "Standards" di bawah) ditunda ke s2, tidak diperbaiki di s1 (keputusan Raditya).
- Nama `Picking` tetap dan tidak masuk `CONTEXT.md`: istilah teknis, bukan domain (keputusan Raditya).
- Risiko untuk s2/CI: screenshot `kamar-desktop` bisa flaky karena timeout 5 detik `toHaveScreenshot` (rinciannya di "Catatan e2e").

**Temuan code-review (titik awal `c0488b1`):**
- Spec, diperbaiki: putaran macet saat seret dilepas di atas Label (ada tes regresi, merah lalu hijau); komentar salah soal pointer capture; Escape dan Close kini diuji juga di Pixel 7.
- Spec, belum diperbaiki:
  - Cadangan hover 12 px di bawah Label kurang di zoom > ~2 atau layar tinggi (~1440 px), jadi Label bisa berkedip di tepi bawahnya.
  - Memilih lagi Benda yang Sheet-nya sudah terbuka tidak memindahkan fokus ke Close.
  - Label di luar layar hanya terpotong, masih bisa difokus.
  - Sheet tertutup tanpa transisi. Di prototipe juga langsung hilang, karena `visibility` tidak ditransisikan.
  - Belum ada e2e untuk "sentuh tidak memicu hover".
- Standards: tidak ada pelanggaran keras. Judgement: lookup Section terduplikasi di Label dan Sheet; prop Label berulang; `IsiChips.tsx` mengekspor `Chips`; `BENDA` dipakai dua kali dengan bentuk berbeda (src dan e2e).

**Catatan e2e:**
- Baseline desktop tanpa Label pun lulus (selisih < toleransi 1%), jadi screenshot tidak menjaga Label; yang menjaga `benda.spec.ts`.
- Di WebGL software satu frame ~260 ms, dengan atau tanpa Label. `toHaveScreenshot` mepet ke timeout 5 detik dan satu kali gagal karena itu. Sesudahnya lulus.

**Langkah Raditya berikutnya:**
1. Review diff dan kedua baseline, terutama letak Label Projects dan Contact di HP.
2. Coba di desktop dan tablet: putar, cubit zoom, ketuk Benda dan Label.
3. Commit dan PR, lalu mulai s2.

## Handoff F3 s2b (2026-12-14)

**Status:** fokus/zoom kamera terpasang. `npm test` (85), `npm run e2e` (81 di cloud; fokus 33 + benda/kamar 41 di Windows Raditya dengan `--workers=1`), lint, dan typecheck lulus. Cek manual di Xiaomi Pad 7: aman (Raditya, 15 Des).

**Ringkasan:**
- `src/kamar/kamera.ts`: `faktorLerp(dt, gerakKurang)` (0,08 per frame prototipe, setara 60 fps) dan `dekati(dari, ke, k)` dengan ambang berhenti prototipe. `BIDIKAN_HOME` = HOME, zoom 1, tanpa offset. Lewat TDD.
- `FokusKamera.tsx`: tiap frame mendekatkan target OrbitControls, `camera.zoom`, dan `setViewOffset` ke `bidikBenda` (Sheet terbuka) atau `BIDIKAN_HOME` (tertutup). Reduced motion: langsung sampai. Memutar atau zoom sendiri menghentikan gerak (sama dengan prototipe).
- `Sheet` melaporkan tingginya (`ukur`, ResizeObserver) untuk offset bottom sheet di HP.

**Asumsi (beda dari prototipe):** posisi kamera ikut digeser sejauh target. Di prototipe hanya target yang di-lerp, jadi sudut pandang ikut berubah. Dengan digeser, sudut yang dipilih pengunjung tetap, sudut azimuth/polar OrbitControls tidak tersentuh, dan selama pengunjung belum memutar, bukti proyeksi s2a (arah kamera = OFFSET_KAMERA) tetap berlaku. Sudut lain dijaga e2e "diputar ke batas". Disetujui Raditya 15 Des ("ok tripod"). Zoom 1,5 dan 1,9 di dalam batas 0,75–2,6.

**E2E:**
- `e2e/fokus.spec.ts`: kelima Benda × 5 layar (1280×720, Pixel 7, tablet 1280×854, 854×1280, dan 768×1024). Kotak Label (tertambat di HOT Benda) harus di dalam layar dan berjarak ≥16 px dari Sheet. Ukuran tablet adalah tebakan untuk Xiaomi Pad 7 (DPR 2,5); cek `innerWidth × innerHeight` di perangkat aslinya.
- Satu tes tanpa reduced motion: Label bergerak lewat ≥3 posisi per frame setelah Sheet dibuka, dan kembali tepat ke posisi awal setelah Escape.
- `fixture-benda.ts`: `KOSONG.hp` jadi [20, 20] (titik lama kena Kamar saat fokus ke Jendela); titik baru `RAK_GRIMOIRE_SAAT_FOKUS_JENDELA`. Tes ganti isi di HP kini mengetuk Benda, bukan Label Skills.
- Screenshot baseline lama tidak berubah (kamera HOME sama). Baseline baru `fokus-laptop-desktop` dan `fokus-laptop-hp` dibuat di Windows Raditya.

**Di luar s2b / ditunda:**
- Kick (lompat saat klik) belum dikerjakan.
- Fokus ke Benda saat intro (issue 07) belum dipikirkan: `FokusKamera` menganggap kamera dikuasai OrbitControls.
- Konstanta 420/720 masih terduplikasi di `Sheet.module.css` dan `benda.ts`.

**Langkah Raditya berikutnya:**
1. Review diff, terutama asumsi geser posisi kamera di atas.
2. Cek di Xiaomi Pad 7: buka kelima Benda (landscape dan potret), gerak halus tanpa patah di 90 Hz, putar/cubit saat Sheet terbuka, tutup lalu kamera kembali.
3. Commit dan PR.

### Perbaikan setelah code review (15 Des)
- **Bug:** pointerdown di canvas (event `start` OrbitControls) menghentikan gerak; memilih lagi Benda yang sama tidak mengubah state, jadi kamera macet di tengah jalan. Kini `Kamar` menaikkan `permintaanFokus` tiap buka/tutup, dan itu yang menyalakan gerak. Ada e2e regresi (merah lalu hijau).
- **Bug:** perubahan lebar layar atau tinggi Sheet menyalakan gerak lagi dan merebut zoom/putaran pengunjung. Kini hanya diikuti kalau pengunjung belum memutar/zoom sejak pilihan terakhir.
- `ZOOM` (min/maks OrbitControls) pindah ke `kamera.ts` dan dites: zoom bidikan ada di dalam batas. Tipe `Bidikan` pindah ke `kamera.ts`. Ambang 0,5 px jadi `offsetNol`.
- e2e: Sheet diukur setelah kamera diam, jarak aman 16 px, layar 768×1024, Kamar diputar ke batas kiri/kanan (desktop, HP), dua screenshot fokus.
- Belum: bukti untuk seluruh badan Benda (proyeksi bbox mesh) butuh hook uji; seam-nya perlu disepakati dulu. Sekarang yang diukur titik HOT, ditambah jarak aman.
