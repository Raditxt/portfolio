import { devices, type Page, type Route } from "@playwright/test";

// Titik layar tiap Benda saat kamera di HOME. Perbarui kalau HOME atau fokus kamera berubah.
export const BENDA = [
  { nama: "Window", section: "About", desktop: [740, 110], hp: [213, 236] },
  // Di HP Kamar terpotong di kiri: Peta di luar layar, hanya Label-nya (ditahan di tepi) yang bisa diklik.
  { nama: "Expedition map", section: "Experience", desktop: [285, 270], hp: null },
  { nama: "Laptop", section: "Projects", desktop: [850, 290], hp: [293, 371] },
  { nama: "Grimoire shelf", section: "Certifications", desktop: [520, 300], hp: [57, 377] },
  { nama: "Phone", section: "Contact", desktop: [785, 278], hp: [247, 361] },
] as const;

const p7 = devices["Pixel 7"];

export const VIEWPORT = {
  desktop: { viewport: { width: 1280, height: 720 } },
  hp: { viewport: p7.viewport, deviceScaleFactor: p7.deviceScaleFactor, isMobile: p7.isMobile, hasTouch: p7.hasTouch, userAgent: p7.userAgent },
};

/** Tidak ada Benda, Label, atau Sheet di sini, di HOME maupun saat kamera fokus ke Jendela. */
export const KOSONG = { desktop: [330, 600], hp: [20, 20] } as const;

export const RAK_GRIMOIRE_SAAT_FOKUS_JENDELA = { desktop: [60, 450], hp: [30, 250] } as const;

// Latar ikut jam WITA; screenshot acuan diambil di Fase Sore.
export const JAM_SORE = new Date("2026-12-15T16:00:00+08:00");

/** Cegat berkas JS yang tidak disebut di HTML awal, yaitu Kamar yang dimuat belakangan. */
export async function tahanBerkasKamar(page: Page, cegat: (route: Route) => Promise<void>) {
  const html = await (await page.request.get("/")).text();
  const awal = new Set([...html.matchAll(/<script[^>]+src="([^"?]+)/g)].map((m) => m[1]));
  await page.route("**/_next/static/**/*.js*", (route) =>
    awal.has(new URL(route.request().url()).pathname) ? route.continue() : cegat(route),
  );
}
