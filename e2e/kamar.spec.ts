import { devices, expect, type Page, test } from "@playwright/test";
import { JAM_SORE } from "./fixture-benda";

// Sinyal siap: atribut data-kamar-siap.
const SIAP = "[data-kamar-siap]";
const TOLERANSI = { maxDiffPixelRatio: 0.01 };

/** Tunggu damping selesai: dua tangkapan berturut-turut identik. */
async function screenshotDiam(page: Page): Promise<Buffer> {
  let sebelum = await page.screenshot();
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(100);
    const sekarang = await page.screenshot();
    if (sekarang.equals(sebelum)) return sekarang;
    sebelum = sekarang;
  }
  throw new Error("Pandangan kamera tidak berhenti bergerak dalam 6 detik");
}

test.beforeEach(({ page }) => page.clock.setFixedTime(JAM_SORE));

test("/kamar tidak diindeks mesin pencari", async ({ page }) => {
  await page.goto("/kamar");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("Kamar Fase Sore di desktop sama dengan screenshot acuan", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/kamar");
  await page.locator(SIAP).waitFor();
  await expect(page).toHaveScreenshot("kamar-desktop.png", TOLERANSI);
});

test.describe("HP", () => {
  const p7 = devices["Pixel 7"];
  test.use({ viewport: p7.viewport, deviceScaleFactor: p7.deviceScaleFactor, isMobile: p7.isMobile, hasTouch: p7.hasTouch, userAgent: p7.userAgent });

  test("Kamar Fase Sore di HP sama dengan screenshot acuan", async ({ page }) => {
    await page.goto("/kamar");
    await page.locator(SIAP).waitFor();
    await expect(page).toHaveScreenshot("kamar-hp.png", TOLERANSI);
  });
});

test("kamera berhenti di batas putar: drag lebih jauh tidak mengubah pandangan", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  test.setTimeout(60_000); // tiga kali menunggu damping selesai
  await page.emulateMedia({ reducedMotion: "reduce" }); // ping Label mati, supaya screenshot bisa identik
  await page.goto("/kamar");
  await page.locator(SIAP).waitFor();
  const awal = await screenshotDiam(page);

  const drag = async () => {
    await page.mouse.move(100, 650);
    await page.mouse.down();
    await page.mouse.move(1200, 80, { steps: 12 });
    await page.mouse.up();
  };

  await drag();
  const diBatas = await screenshotDiam(page);
  expect(diBatas.equals(awal)).toBe(false);

  await drag();
  const lewatBatas = await screenshotDiam(page);
  expect(lewatBatas.equals(diBatas)).toBe(true);
});

// Latar hanya siang dan malam; warna dari src/kamar/latar.ts; jam di sini WITA (UTC+8).
for (const [jam, waktu, warna] of [
  ["07:00", "siang", "rgb(74, 69, 64)"],
  ["16:00", "siang", "rgb(74, 69, 64)"],
  ["20:00", "malam", "rgb(46, 42, 39)"],
  ["02:00", "malam", "rgb(46, 42, 39)"],
] as const) {
  test(`jam ${jam} WITA: latar Kamar ${waktu}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2026-12-15T${jam}:00+08:00`));
    await page.goto("/kamar");
    const latar = page.locator("[data-waktu]");
    await expect(latar).toHaveAttribute("data-waktu", waktu);
    await expect(latar).toHaveCSS("background-color", warna);
  });
}
