import { expect, type Page, test } from "@playwright/test";
import { BENDA, JAM_SORE, KOSONG, VIEWPORT } from "./fixture-benda";

// Render 3D tanpa GPU lambat; dengan banyak worker, 30 detik bawaan tidak cukup.
test.describe.configure({ timeout: 60_000 });

const label = (page: Page, section: string) => page.getByRole("button", { name: `Open ${section}`, exact: true });

// Xiaomi Pad 7: layar 3200×2136, dianggap DPR 2,5. Cek ulang `innerWidth × innerHeight` di perangkat aslinya.
const TABLET = { viewport: { width: 1280, height: 854 } };
const TABLET_POTRET = { viewport: { width: 854, height: 1280 } };
// Sheet samping di layar tersempit: area yang tersisa paling kecil.
const TABLET_KECIL = { viewport: { width: 768, height: 1024 } };
// Mesh Benda lebih lebar dari kotak Label, jadi kotak Label tidak boleh menempel di tepi Sheet.
const JARAK_AMAN = 16;

/** Tunggu sampai posisi Label berhenti berubah: kamera sudah sampai di bidikannya. */
async function kotakDiam(page: Page, section: string) {
  const kotak = () => label(page, section).boundingBox();
  let sebelum = await kotak();
  await expect(async () => {
    await page.waitForTimeout(300);
    const sekarang = await kotak();
    const diam = JSON.stringify(sekarang) === JSON.stringify(sebelum);
    sebelum = sekarang;
    expect(diam).toBe(true);
  }).toPass({ timeout: 20_000 });
  return sebelum!;
}

async function bukaKamar(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/kamar");
  await page.locator("[data-kamar-siap]").waitFor();
}

/** Seret jauh ke samping sampai kamera berhenti di batas azimuth. */
async function putarKeBatas(page: Page, arah: 1 | -1) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height * 0.15);
  await page.mouse.down();
  await page.mouse.move(width / 2 + arah * width, height * 0.15, { steps: 10 });
  await page.mouse.up();
  await kotakDiam(page, "About");
}

/** Label (tertambat di titik HOT Benda) ada di layar dan berjarak aman dari Sheet. */
async function pastikanTidakTertutup(page: Page, section: string) {
  await label(page, section).click();
  const kotak = await kotakDiam(page, section);
  const sheet = (await page.getByRole("dialog").boundingBox())!;
  const { width, height } = page.viewportSize()!;
  // Sama dengan `@media (max-width: 720px)`: di atasnya Sheet dari samping, di bawahnya dari bawah.
  const bebas = width > 720 ? { kanan: sheet.x, bawah: height } : { kanan: width, bawah: sheet.y };
  expect(kotak.x, section).toBeGreaterThanOrEqual(0);
  expect(kotak.y, section).toBeGreaterThanOrEqual(0);
  expect(kotak.x + kotak.width, section).toBeLessThanOrEqual(bebas.kanan - JARAK_AMAN);
  expect(kotak.y + kotak.height, section).toBeLessThanOrEqual(bebas.bawah - JARAK_AMAN);
}

const LAYAR = {
  desktop: VIEWPORT.desktop,
  hp: VIEWPORT.hp,
  tablet: TABLET,
  "tablet potret": TABLET_POTRET,
  "tablet 768": TABLET_KECIL,
};

for (const [nama, perangkat] of Object.entries(LAYAR)) {
  test.describe(nama, () => {
    test.use(perangkat);

    for (const { section } of BENDA) {
      test(`Benda ${section} yang dipilih tidak tertutup Sheet`, async ({ page }) => {
        await bukaKamar(page);
        await pastikanTidakTertutup(page, section);
      });
    }
  });
}

// Bidikan dihitung dari sudut HOME; sudut lain menggeser letak HOT terhadap titik fokus.
for (const nama of ["desktop", "hp"] as const) {
  for (const arah of [1, -1] as const) {
    test.describe(nama, () => {
      test.use(VIEWPORT[nama]);

      test(`setelah Kamar diputar ke batas ${arah > 0 ? "kanan" : "kiri"}, Benda yang dipilih tetap tidak tertutup Sheet`, async ({ page }) => {
        test.setTimeout(180_000);
        await bukaKamar(page);
        await putarKeBatas(page, arah);
        for (const { section } of BENDA) {
          await pastikanTidakTertutup(page, section);
          await page.keyboard.press("Escape");
          await kotakDiam(page, section);
        }
      });
    });
  }
}

// Adegan 3D diverifikasi dengan screenshot (CLAUDE.md). Satu Benda per arah Sheet sudah cukup.
for (const nama of ["desktop", "hp"] as const) {
  test.describe(nama, () => {
    test.use(VIEWPORT[nama]);
    test.beforeEach(({ page }) => page.clock.setFixedTime(JAM_SORE));

    test("kamera fokus ke Laptop sama dengan screenshot acuan", async ({ page }) => {
      await bukaKamar(page);
      await label(page, "Projects").click();
      await kotakDiam(page, "Projects");
      await expect(page).toHaveScreenshot(`fokus-laptop-${nama}.png`, { maxDiffPixelRatio: 0.01, timeout: 15_000 });
    });
  });
}

test.describe("gerak kamera", () => {
  test.use(VIEWPORT.desktop);

  test("bergerak halus ke Benda saat Sheet dibuka, kembali ke posisi awal saat ditutup", async ({ page }) => {
    await page.goto("/kamar");
    await page.locator("[data-kamar-siap]").waitFor();
    const awal = await kotakDiam(page, "Experience");

    // Lerp: posisi Label berubah sedikit demi sedikit, bukan lompat sekali. Diukur per frame di halaman.
    const jejak = await label(page, "Experience").evaluate(
      (el) =>
        new Promise<number[]>((selesai) => {
          const x: number[] = [];
          const catat = () => {
            x.push(Math.round(el.getBoundingClientRect().x));
            if (x.length < 20) requestAnimationFrame(catat);
            else selesai(x);
          };
          (el as HTMLButtonElement).click();
          requestAnimationFrame(catat);
        }),
    );
    expect(new Set(jejak).size).toBeGreaterThanOrEqual(3);
    const fokus = await kotakDiam(page, "Experience");
    expect(fokus.x).not.toBeCloseTo(awal.x, 0);

    await page.keyboard.press("Escape");
    const kembali = await kotakDiam(page, "Experience");
    expect(kembali.x).toBeCloseTo(awal.x, 0);
    expect(kembali.y).toBeCloseTo(awal.y, 0);
  });

  // Regresi: pointerdown di canvas (event start OrbitControls) menghentikan gerak; memilih lagi Benda yang sama
  // tidak mengubah state React, tetapi kamera tetap harus melanjutkan ke bidikannya.
  test("memilih lagi Benda yang sama saat kamera bergerak: kamera tetap sampai", async ({ page }) => {
    await page.goto("/kamar");
    await page.locator("[data-kamar-siap]").waitFor();
    await label(page, "About").click();
    const tujuan = await kotakDiam(page, "About");
    await page.keyboard.press("Escape");
    await kotakDiam(page, "About");

    await label(page, "About").evaluate(async (el, [x, y]) => {
      const frame = () => new Promise(requestAnimationFrame);
      const canvas = document.querySelector("canvas")!;
      const pointer = { bubbles: true, pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, clientX: x, clientY: y };
      const x0 = el.getBoundingClientRect().x;
      (el as HTMLButtonElement).click();
      // Tunggu kamera mulai bergerak, baru ganggu.
      while (el.getBoundingClientRect().x === x0) await frame();
      canvas.dispatchEvent(new PointerEvent("pointerdown", pointer));
      document.dispatchEvent(new PointerEvent("pointerup", pointer));
      (el as HTMLButtonElement).click();
    }, KOSONG.desktop);

    const akhir = await kotakDiam(page, "About");
    expect(akhir.x).toBeCloseTo(tujuan.x, 0);
    expect(akhir.y).toBeCloseTo(tujuan.y, 0);
  });
});
