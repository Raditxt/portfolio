import { expect, test } from "@playwright/test";

test("halaman utama terbuka", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Raditxt");
});

test("favicon logo R terpasang", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="icon"]').getAttribute("href");
  const res = await request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/svg+xml");
});

const deskripsi =
  "Computer engineering student in Makassar, Indonesia, looking for a software engineering internship. Explore my projects, experience and certifications in a 3D room.";

test("meta description terpasang", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", deskripsi);
});

test("judul, deskripsi, dan alamat preview link benar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Raditya Mulya Akbar · Software engineer",
  );
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", deskripsi);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://raditxt.vercel.app");
});

test("gambar preview link beralamat production dan punya alt", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/raditxt\.vercel\.app\//);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    "Isometric 3D room with a bookshelf, laptop, bed and sunset window, next to the name Raditya Mulya Akbar, software engineer",
  );
});

test("gambar preview link terbuka", async ({ page, request }) => {
  await page.goto("/");
  const alamat = new URL((await page.locator('meta[property="og:image"]').getAttribute("content"))!);
  // og:image menunjuk ke production; yang diuji server lokal, jadi hanya path dan query yang dipakai.
  const res = await request.get(alamat.pathname + alamat.search);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/png");
});
