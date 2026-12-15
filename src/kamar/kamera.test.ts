import { describe, expect, it } from "vitest";
import { BENDA, bidikBenda } from "./benda";
import { BIDIKAN_HOME, type Bidikan, ZOOM, dekati, faktorLerp, frustumIso } from "./kamera";

describe("frustumIso", () => {
  it("16:9 sama dengan prototipe: tinggi 11.5, lebar mengikuti aspect", () => {
    const f = frustumIso(1600, 900);
    expect(f.top).toBeCloseTo(5.75, 3);
    expect(f.bottom).toBeCloseTo(-5.75, 3);
    expect(f.right).toBeCloseTo(10.222, 3);
    expect(f.left).toBeCloseTo(-10.222, 3);
  });

  // Setengah lebar bbox shell Kamar dilihat dari HOME: pojok (−5.3, y, 5)
  // terproyeksi 7.354 ke kiri sumbu kanan kamera. Dihitung terpisah dari kode.
  const SETENGAH_LEBAR_KAMAR = 7.354;

  it.each([
    ["1:1", 1000, 1000],
    ["0.9", 900, 1000],
  ])("%s: kiri dan kanan Kamar pas di tepi layar", (_rasio, lebar, tinggi) => {
    const f = frustumIso(lebar, tinggi);
    expect(f.right).toBeCloseTo(SETENGAH_LEBAR_KAMAR, 2);
    expect(f.left).toBeCloseTo(-SETENGAH_LEBAR_KAMAR, 2);
    expect(f.top / f.right).toBeCloseTo(tinggi / lebar, 6);
  });

  // Potret (HP, tablet potret): Kamar 1,6x lebih besar dari pas-lebar, tepi kiri terpotong.
  // Tepi kanan tetap di 6, supaya Label Projects di kanan Laptop masih utuh.
  it.each([
    ["HP 412×915", 412, 915],
    ["tablet potret 854×1280", 854, 1280],
  ])("%s: Kamar 1,6x lebih besar, tepi kanan di 6", (_nama, lebar, tinggi) => {
    const f = frustumIso(lebar, tinggi);
    const tinggiPasLebar = (2 * SETENGAH_LEBAR_KAMAR * tinggi) / lebar;
    expect(f.top - f.bottom).toBeCloseTo(tinggiPasLebar / 1.6, 2);
    expect(f.right).toBeCloseTo(6, 6);
    expect((f.right - f.left) / (f.top - f.bottom)).toBeCloseTo(lebar / tinggi, 6);
  });
});

describe("faktorLerp", () => {
  it("0,08 per frame pada 60 fps, sama dengan prototipe", () => {
    expect(faktorLerp(1 / 60, false)).toBeCloseTo(0.08, 6);
  });

  it("dua frame 120 Hz sama jauhnya dengan satu frame 60 Hz", () => {
    const k = faktorLerp(1 / 120, false);
    expect(1 - (1 - k) ** 2).toBeCloseTo(faktorLerp(1 / 60, false), 9);
  });

  it("reduced motion: langsung sampai", () => {
    expect(faktorLerp(1 / 60, true)).toBe(1);
  });
});

describe("dekati", () => {
  const fokus: Bidikan = { target: [1, 3, -4], zoom: 1.9, offset: [210, 0] };

  it("k = 1: langsung di bidikan tujuan dan sampai", () => {
    expect(dekati(BIDIKAN_HOME, fokus, 1)).toEqual({ bidikan: fokus, sampai: true });
  });

  it("k = 0,5: setengah jalan, belum sampai", () => {
    const dari: Bidikan = { target: [0, 0, 0], zoom: 1, offset: [0, 100] };
    expect(dekati(dari, fokus, 0.5)).toEqual({
      bidikan: { target: [0.5, 1.5, -2], zoom: 1.45, offset: [105, 50] },
      sampai: false,
    });
  });

  // Ambang berhenti dari prototipe: target < 0,01, zoom < 0,005, offset < 0,5 px.
  it("sisa jarak di bawah ambang prototipe: dibulatkan ke tujuan dan sampai", () => {
    const dari: Bidikan = { target: [1.005, 3, -4.005], zoom: 1.896, offset: [209.6, 0.4] };
    expect(dekati(dari, fokus, 0.08)).toEqual({ bidikan: fokus, sampai: true });
  });

  it("satu komponen masih di atas ambang: belum sampai", () => {
    const dari: Bidikan = { target: [1, 3, -4], zoom: 1.9, offset: [205, 0] };
    expect(dekati(dari, fokus, 0.08).sampai).toBe(false);
  });
});

// OrbitControls men-clamp zoom; bidikan di luar batas akan dilawan clamp setiap frame.
it.each(BENDA.flatMap((benda) => [1280, 412].map((lebar) => [benda, lebar] as const)))(
  "zoom bidikan %s di lebar %i ada di dalam batas OrbitControls",
  (benda, lebar) => {
    const { zoom } = bidikBenda(benda, { lebar, tinggi: 915, tinggiSheet: 500 });
    expect(zoom).toBeGreaterThanOrEqual(ZOOM.min);
    expect(zoom).toBeLessThanOrEqual(ZOOM.maks);
  },
);
