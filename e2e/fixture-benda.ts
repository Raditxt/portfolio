import { devices } from "@playwright/test";

// Titik layar tetap di atas tiap Benda saat kamera di HOME (issue 06 s1). Titiknya tidak
// tertutup Label. Harus diperbarui begitu kamera HOME berubah atau fokus kamera masuk (s2).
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

/** Lantai kosong: tidak ada Benda, Label, atau Sheet di sini. */
export const KOSONG = { desktop: [330, 600], hp: [206, 150] } as const;
