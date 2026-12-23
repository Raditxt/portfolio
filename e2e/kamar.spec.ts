import { devices, expect, type Page, test } from "@playwright/test";
import { JAM_SORE, tahanBerkasKamar } from "./fixture-benda";

// Sinyal siap: atribut data-kamar-siap.
const SIAP = "[data-kamar-siap]";
// WebGL software: satu frame bisa ratusan ms, dan membuat ulang baseline butuh dua tangkapan identik.
const TOLERANSI = { maxDiffPixelRatio: 0.01, timeout: 15_000 };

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

test("halaman utama boleh diindeks mesin pencari", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

test("Kamar Fase Sore di desktop sama dengan screenshot acuan", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await page.locator(SIAP).waitFor();
  await expect(page).toHaveScreenshot("kamar-desktop.png", TOLERANSI);
});

test.describe("HP", () => {
  const p7 = devices["Pixel 7"];
  test.use({ viewport: p7.viewport, deviceScaleFactor: p7.deviceScaleFactor, isMobile: p7.isMobile, hasTouch: p7.hasTouch, userAgent: p7.userAgent });

  test("Kamar Fase Sore di HP sama dengan screenshot acuan", async ({ page }) => {
    await page.goto("/");
    await page.locator(SIAP).waitFor();
    await expect(page).toHaveScreenshot("kamar-hp.png", TOLERANSI);
  });
});

test("kamera berhenti di batas putar: drag lebih jauh tidak mengubah pandangan", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  test.setTimeout(60_000); // tiga kali menunggu damping selesai
  await page.emulateMedia({ reducedMotion: "reduce" }); // ping Label mati, supaya screenshot bisa identik
  await page.goto("/");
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
    await page.goto("/");
    const latar = page.locator("[data-waktu]");
    await expect(latar).toHaveAttribute("data-waktu", waktu);
    await expect(latar).toHaveCSS("background-color", warna);
  });
}

test("HUD menampilkan nama sebagai h1, di dalam satu main", async ({ page }) => {
  await page.goto("/");
  await page.locator(SIAP).waitFor();
  await expect(page.getByRole("heading", { level: 1, name: "Raditya Mulya Akbar" })).toBeVisible();
  await expect(page.getByText("Software engineer · Makassar, Indonesia")).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);
});

test("teks muat tampil sampai Kamar siap", async ({ page }) => {
  // Berkas Kamar ditahan sampai teks muat terlihat.
  let lepas = () => {};
  const tertahan = new Promise<void>((selesai) => (lepas = selesai));
  let diminta = false;
  await tahanBerkasKamar(page, async (route) => {
    diminta = true;
    await tertahan;
    await route.continue();
  });
  await page.goto("/");
  // Permintaan berkas Kamar menandakan React sudah jalan; sebelum itu teksnya hanya HTML dari server.
  await expect.poll(() => diminta).toBe(true);
  const muat = page.getByText("Lighting the lanterns…");
  await expect(muat).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Raditya Mulya Akbar" })).toBeVisible();
  lepas();
  await page.locator(SIAP).waitFor();
  await expect(muat).toBeHidden();
});

// Animasi yang masih berjalan di dalam elemen, termasuk pseudo-element.
const animasiBerjalan = (el: Element) =>
  el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length;

test("denyut Label berhenti sendiri", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await page.locator(SIAP).waitFor();
  const label = page.getByRole("button", { name: "Open About", exact: true });
  // Nama animasi tetap terbaca setelah selesai, jadi ini membuktikan denyutnya memang terpasang.
  const denyut = await label.evaluate((el) => getComputedStyle(el.querySelector("span")!, "::after").animationName);
  expect(denyut).not.toBe("none");
  await expect.poll(() => label.evaluate(animasiBerjalan), { timeout: 15_000 }).toBe(0);
});

test("gerakan Latar bisa dijeda dan dilanjutkan", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/");
  await page.locator(SIAP).waitFor();
  const latar = page.locator("[data-waktu]");
  expect(await latar.evaluate(animasiBerjalan)).toBeGreaterThan(0);
  const jeda = page.getByRole("button", { name: "Pause background motion" });
  const { width, height } = (await jeda.boundingBox())!;
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  await jeda.click();
  await expect.poll(() => latar.evaluate(animasiBerjalan)).toBe(0);
  await page.getByRole("button", { name: "Resume background motion" }).click();
  await expect.poll(() => latar.evaluate(animasiBerjalan)).toBeGreaterThan(0);
});

for (const [width, height] of [[667, 375], [844, 390], [667, 520], [800, 600], [932, 700], [1024, 768], [1024, 834]]) {
  test(`HUD tidak menutupi Label di ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator(SIAP).waitFor();
    const hud = (await page.locator("header").boundingBox())!;
    for (const label of await page.getByRole("button", { name: /^Open / }).all()) {
      const k = (await label.boundingBox())!;
      const pisah = k.x >= hud.x + hud.width || k.y >= hud.y + hud.height;
      expect(pisah, (await label.innerText())).toBe(true);
    }
  });
}
