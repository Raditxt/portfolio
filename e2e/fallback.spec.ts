import { expect, test } from "@playwright/test";
import { tahanBerkasKamar } from "./fixture-benda";

const CATATAN = "This browser can't display the 3D room, so everything is shown as a list.";
const SECTION = ["About", "Experience", "Projects", "Certifications", "Contact"];

test.describe("tanpa WebGL", () => {
  // Browser tanpa WebGL: getContext memberi null untuk semua konteks webgl.
  test.beforeEach(({ page }) =>
    page.addInitScript(() => {
      const asli = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...sisa: unknown[]) {
        return id.startsWith("webgl") || id === "experimental-webgl" ? null : asli.call(this, id as "2d", ...(sisa as []));
      } as typeof asli;
    }),
  );

  test("halaman utama menampilkan Daftar dengan catatan fallback, tanpa canvas", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#daftar section h2")).toHaveText(SECTION);
    await expect(page.getByText(CATATAN)).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
  });

  test("/list tetap 200 tanpa catatan fallback", async ({ page }) => {
    const res = await page.goto("/list");
    expect(res?.status()).toBe(200);
    await expect(page.locator("#daftar section h2")).toHaveText(SECTION);
    await expect(page.getByText(CATATAN)).toHaveCount(0);
  });
});

test("halaman utama dengan WebGL menampilkan Kamar, tanpa catatan fallback", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-kamar-siap]").waitFor();
  await expect(page.getByText(CATATAN)).toHaveCount(0);
  await expect(page.locator("#daftar")).toHaveCount(0);
});

test.describe("hash #daftar", () => {
  test("dengan WebGL menampilkan Daftar tanpa catatan fallback dan tanpa canvas", async ({ page }) => {
    await page.goto("/#daftar");
    await expect(page.locator("#daftar section h2")).toHaveText(SECTION);
    await expect(page.getByText(CATATAN)).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
  });

  test("berpindah antara Kamar dan Daftar tanpa muat ulang", async ({ page }) => {
    await page.goto("/");
    await page.locator("[data-kamar-siap]").waitFor();
    await page.evaluate(() => (location.hash = "#daftar"));
    await expect(page.locator("#daftar section h2")).toHaveText(SECTION);
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.goBack();
    await page.locator("[data-kamar-siap]").waitFor();
    await expect(page.locator("#daftar")).toHaveCount(0);
  });
});

test("berkas Kamar gagal diunduh: Daftar tampil dengan catatan khusus", async ({ page }) => {
  await tahanBerkasKamar(page, (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("#daftar section h2")).toHaveText(SECTION);
  await expect(page.getByText("The 3D room didn't load, so everything is shown as a list. Reload the page to try again.")).toBeVisible();
  await expect(page.getByText(CATATAN)).toHaveCount(0);
});
