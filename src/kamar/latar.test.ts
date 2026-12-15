import { describe, expect, it } from "vitest";
import { latarDariFase, posisiBintang } from "./latar";

// Latar hanya dua varian: siang (Pagi–Sore) dan malam (Malam, Tengah malam).
it.each([
  ["pagi", "siang"],
  ["siang", "siang"],
  ["sore", "siang"],
  ["malam", "malam"],
  ["tengah-malam", "malam"],
] as const)("Fase %s memakai latar %s", (fase, waktu) => {
  expect(latarDariFase(fase).waktu).toBe(waktu);
});

it("siang: batu terang (stoneL) dengan grid, burung, tanpa bintang", () => {
  expect(latarDariFase("siang")).toEqual({
    waktu: "siang",
    warna: "#4A4540",
    warnaGrid: "#544E48",
    burung: "#2E2A27",
    bintang: 0,
    bintangJatuh: false,
  });
});

it("malam: batu gelap (stoneD) dengan grid, bintang dan bintang jatuh, tanpa burung", () => {
  expect(latarDariFase("malam")).toEqual({
    waktu: "malam",
    warna: "#2E2A27",
    warnaGrid: "#37332F",
    burung: null,
    bintang: 90,
    bintangJatuh: true,
  });
});

describe("posisiBintang", () => {
  it("sama setiap kali dimuat (tidak berkedip antar render)", () => {
    expect(posisiBintang(90)).toEqual(posisiBintang(90));
  });

  it("semua di dalam layar (persen 0–100) dan sebanyak yang diminta", () => {
    const bintang = posisiBintang(90);
    expect(bintang).toHaveLength(90);
    for (const { x, y } of bintang) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(100);
    }
  });
});
