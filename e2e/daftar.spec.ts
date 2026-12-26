import { expect, test } from "@playwright/test";

test("Daftar menampilkan lima Section berurutan", async ({ page }) => {
  await page.goto("/list");
  await expect(page.locator("#daftar section h2")).toHaveText([
    "About",
    "Experience",
    "Projects",
    "Certifications",
    "Contact",
  ]);
});

test("tombol salin di Kontak menyalin email", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/list");
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("button", { name: "email copied" })).toBeVisible();
  const isi = await page.evaluate(() => navigator.clipboard.readText());
  expect(isi).toBe("radityamulyaakbar2@gmail.com");
});

test("tiap project menyebut tech stack-nya", async ({ page }) => {
  await page.goto("/list");
  const kartu = page.locator("#project article");
  await expect(kartu).toHaveCount(3);
  for (const k of await kartu.all()) await expect(k.getByText(/^Built with /)).toBeVisible();
});

test("Certifications hanya berisi sertifikat, tanpa daftar skill", async ({ page }) => {
  await page.goto("/list");
  await expect(page.locator("#skill h3")).toHaveCount(0);
  await expect(page.getByText("Issued by Dicoding")).toBeVisible();
});

test("Daftar sama dengan screenshot acuan", async ({ page }) => {
  await page.goto("/list");
  await expect(page).toHaveScreenshot("daftar.png", { fullPage: true });
});

test("URL versi daftar /list tetap menampilkan daftar (kontrak lamaran)", async ({ page }) => {
  const res = await page.goto("/list");
  expect(res?.status()).toBe(200);
  await expect(page.locator("#daftar section h2")).toHaveText([
    "About",
    "Experience",
    "Projects",
    "Certifications",
    "Contact",
  ]);
});

test("/list tidak menampilkan catatan fallback", async ({ page }) => {
  await page.goto("/list");
  await expect(page.getByText("can't display the 3D room")).toHaveCount(0);
});

test("tombol dan tautan di Daftar punya area sentuh minimal 44px", async ({ page }) => {
  await page.goto("/list");
  const kontrol = page.locator("#daftar").locator("a, button");
  await expect(kontrol).not.toHaveCount(0);
  for (const el of await kontrol.all()) {
    const { width, height } = (await el.boundingBox())!;
    expect.soft(Math.min(width, height), await el.innerText()).toBeGreaterThanOrEqual(44);
  }
});
