import { expect, type Page, test } from "@playwright/test";
import { BENDA, KOSONG, RAK_GRIMOIRE_SAAT_FOKUS_JENDELA, VIEWPORT } from "./fixture-benda";

const label = (page: Page, section: string) => page.getByRole("button", { name: `Open ${section}`, exact: true });
const sheet = (page: Page) => page.getByRole("dialog");

async function bukaKamar(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("[data-kamar-siap]").waitFor();
  await expect(page.getByRole("button", { name: /^Open / })).toHaveCount(BENDA.length);
}

async function pastikanSheet(page: Page, nama: string, section: string) {
  await expect(page.getByRole("dialog", { name: section, exact: true })).toBeVisible();
  await expect(sheet(page).getByText(nama, { exact: true })).toBeVisible();
  await expect(sheet(page).getByRole("button", { name: "Close" })).toBeFocused();
}

for (const perangkat of ["desktop", "hp"] as const) {
  test.describe(perangkat, () => {
    test.use(VIEWPORT[perangkat]);

    const tekan = (page: Page, [x, y]: readonly [number, number]) =>
      perangkat === "hp" ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);

    for (const { nama, section, ...titik } of BENDA) {
      test(`Label ${section} membuka Section-nya`, async ({ page }) => {
        await bukaKamar(page);
        await (perangkat === "hp" ? label(page, section).tap() : label(page, section).click());
        await pastikanSheet(page, nama, section);
      });

      const titikBenda = titik[perangkat];
      if (titikBenda) test(`klik Benda ${nama} membuka Section ${section}`, async ({ page }) => {
        await bukaKamar(page);
        await tekan(page, titikBenda);
        await pastikanSheet(page, nama, section);
      });
    }

    test("CV bisa dibuka dari Section About", async ({ page }) => {
      await bukaKamar(page);
      await label(page, "About").click();
      const cv = sheet(page).getByRole("link", { name: "CV" });
      await expect(cv).toBeInViewport();
      await expect(cv).toHaveAttribute("href", "/cv.pdf");
    });

    test("Label tidak bertumpuk dan tidak terpotong", async ({ page }) => {
      await bukaKamar(page);
      const kotak = [];
      for (const { section } of BENDA) kotak.push((await label(page, section).boundingBox())!);
      const { width, height } = VIEWPORT[perangkat].viewport;
      for (const [i, a] of kotak.entries()) {
        expect(a.x >= 0 && a.y >= 0 && a.x + a.width <= width && a.y + a.height <= height, BENDA[i].section).toBe(true);
        for (const b of kotak.slice(0, i)) {
          const pisah = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
          expect(pisah, `${BENDA[i].section} bertumpuk`).toBe(true);
        }
      }
    });

    test("Label dan Close punya area sentuh minimal 44px", async ({ page }) => {
      await bukaKamar(page);
      for (const { section } of BENDA) {
        // Label setinggi 32px; area sentuhnya melebar 6px ke atas dan ke bawah.
        const kena = await label(page, section).evaluate((el) => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [y - 5.9, y + height + 5.9].map((titik) => el.contains(document.elementFromPoint(x + width / 2, titik)));
        });
        expect(kena, section).toEqual([true, true]);
      }
      await label(page, "Certifications").click();
      const tutup = (await sheet(page).getByRole("button", { name: "Close" }).boundingBox())!;
      expect(Math.min(tutup.width, tutup.height)).toBeGreaterThanOrEqual(44);
    });

    test("klik area kosong menutup Sheet dan fokus kembali ke Label", async ({ page }) => {
      await bukaKamar(page);
      await tekan(page, BENDA[0][perangkat]);
      await expect(sheet(page)).toBeVisible();
      await tekan(page, KOSONG[perangkat]);
      await expect(sheet(page)).toHaveCount(0);
      await expect(label(page, "About")).toBeFocused();
    });

    test("memilih Benda lain saat Sheet terbuka mengganti isinya", async ({ page }) => {
      await bukaKamar(page);
      await tekan(page, BENDA[0][perangkat]);
      await pastikanSheet(page, "Window", "About");
      await tekan(page, RAK_GRIMOIRE_SAAT_FOKUS_JENDELA[perangkat]);
      await pastikanSheet(page, "Grimoire shelf", "Certifications");
      await expect(sheet(page)).toHaveCount(1);
    });

    test("letak Sheet", async ({ page }) => {
      await bukaKamar(page);
      await label(page, "Certifications").click();
      const kotak = (await sheet(page).boundingBox())!;
      const { width, height } = VIEWPORT[perangkat].viewport;
      if (perangkat === "desktop") {
        expect(kotak).toEqual({ x: width - 420, y: 0, width: 420, height });
      } else {
        expect(kotak.x).toBe(0);
        expect(kotak.width).toBe(width);
        expect(kotak.y + kotak.height).toBeCloseTo(height, 0);
        expect(kotak.height).toBeLessThanOrEqual(height * 0.64 + 1);
      }
    });

    test("Escape menutup Sheet dari mana pun fokus berada", async ({ page }) => {
      await bukaKamar(page);
      await label(page, "Projects").click();
      await expect(sheet(page)).toBeVisible();
      await label(page, "Certifications").focus();
      await page.keyboard.press("Escape");
      await expect(sheet(page)).toHaveCount(0);
      await expect(label(page, "Projects")).toBeFocused();
    });

    test("tombol Close menutup Sheet dan fokus kembali ke Label", async ({ page }) => {
      await bukaKamar(page);
      await label(page, "Contact").press("Enter");
      await sheet(page).getByRole("button", { name: "Close" }).click();
      await expect(sheet(page)).toHaveCount(0);
      await expect(label(page, "Contact")).toBeFocused();
    });
  });
}

test.describe("desktop", () => {
  test.use(VIEWPORT.desktop);

  test("urutan Tab Label mengikuti ORDER prototipe", async ({ page }) => {
    await bukaKamar(page);
    for (const { section } of BENDA) {
      await page.keyboard.press("Tab");
      await expect(label(page, section)).toBeFocused();
    }
  });

  test("menyeret dari Benda memutar Kamar, bukan membuka Sheet", async ({ page }) => {
    await bukaKamar(page);
    const sebelum = await label(page, "Projects").boundingBox();
    const [x, y] = BENDA[2].desktop;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 80, y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => label(page, "Projects").boundingBox()).not.toEqual(sebelum);
    await expect(sheet(page)).toHaveCount(0);
  });

  test("seret yang dilepas di atas Label tidak membuat Kamar terus berputar", async ({ page }) => {
    await bukaKamar(page);
    const kotak = (await label(page, "Contact").boundingBox())!;
    await page.mouse.move(...KOSONG.desktop);
    await page.mouse.down();
    await page.mouse.move(kotak.x + 40, kotak.y + 16);
    await page.mouse.up();
    // Damping selesai: posisi Label berhenti berubah.
    const posisi = () => label(page, "Certifications").evaluate((el) => el.getBoundingClientRect().x);
    const diam = async () => {
      await expect(async () => {
        const a = await posisi();
        await page.waitForTimeout(600);
        expect(await posisi()).toBeCloseTo(a, 1);
      }).toPass({ timeout: 20_000 });
      return posisi();
    };
    const sebelum = await diam();
    await page.mouse.move(700, 650, { steps: 3 });
    await page.waitForTimeout(600);
    expect(await diam()).toBeCloseTo(sebelum, 0);
    await expect(sheet(page)).toHaveCount(0);
  });

  test("Sheet non-modal: Kamar tetap bisa diputar dan Sheet tetap terbuka", async ({ page }) => {
    await bukaKamar(page);
    await label(page, "About").click();
    await expect(sheet(page)).toBeVisible();
    const sebelum = await label(page, "Experience").boundingBox();
    const [x, y] = KOSONG.desktop;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 80, y, { steps: 5 });
    await page.mouse.up();
    await expect.poll(() => label(page, "Experience").boundingBox()).not.toEqual(sebelum);
    await expect(sheet(page)).toBeVisible();
  });

  test("hover mouse mengangkat Benda beserta Label-nya", async ({ page }) => {
    await bukaKamar(page);
    const awal = (await label(page, "Certifications").boundingBox())!.y;
    await page.mouse.move(...BENDA[3].desktop);
    await expect.poll(async () => (await label(page, "Certifications").boundingBox())!.y).toBeLessThan(awal - 3);
    await page.mouse.move(...KOSONG.desktop);
    await expect.poll(async () => (await label(page, "Certifications").boundingBox())!.y).toBeCloseTo(awal, 0);
  });
});
