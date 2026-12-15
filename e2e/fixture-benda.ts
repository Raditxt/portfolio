import { devices } from "@playwright/test";

// Titik layar tiap Benda saat kamera di HOME. Perbarui kalau HOME atau fokus kamera berubah.
export const BENDA = [
  { nama: "Window", section: "About", desktop: [740, 110], hp: [250, 305] },
  { nama: "Expedition map", section: "Experience", desktop: [285, 270], hp: [47, 379] },
  { nama: "Laptop", section: "Projects", desktop: [850, 290], hp: [300, 389] },
  { nama: "Grimoire shelf", section: "Skills", desktop: [520, 300], hp: [152, 393] },
  { nama: "Phone", section: "Contact", desktop: [785, 278], hp: [271, 383] },
] as const;

const p7 = devices["Pixel 7"];

export const VIEWPORT = {
  desktop: { viewport: { width: 1280, height: 720 } },
  hp: { viewport: p7.viewport, deviceScaleFactor: p7.deviceScaleFactor, isMobile: p7.isMobile, hasTouch: p7.hasTouch, userAgent: p7.userAgent },
};

/** Tidak ada Benda, Label, atau Sheet di sini, di HOME maupun saat kamera fokus ke Jendela. */
export const KOSONG = { desktop: [330, 600], hp: [20, 20] } as const;

export const RAK_GRIMOIRE_SAAT_FOKUS_JENDELA = { desktop: [60, 450], hp: [40, 220] } as const;
