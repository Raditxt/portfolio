import { describe, expect, it } from "vitest";
import { BENDA, DATA_BENDA, bidikBenda, sectionDariBenda, type Bidikan } from "./benda";
import { OFFSET_KAMERA, frustumIso, type V3 } from "./kamera";

// Pasangan dari glosarium (CONTEXT.md) dan prototipe (OBJ).
it.each([
  ["jendela", "tentang"],
  ["petaEkspedisi", "pengalaman"],
  ["laptop", "project"],
  ["rakGrimoire", "skill"],
  ["hp", "kontak"],
] as const)("Benda %s membuka Section %s", (benda, section) => {
  expect(sectionDariBenda(benda)).toBe(section);
});

// Angka dari prototipe: FOCUS, zoom 1.9 / 1.5, offX 210, offY = tinggi Sheet / 2.
describe("bidikBenda", () => {
  it("desktop: menatap fokus Benda, zoom 1.9, digeser setengah lebar Sheet (420 / 2)", () => {
    expect(bidikBenda("laptop", { lebar: 1280, tinggiSheet: 0 })).toEqual({
      target: [1.15, 2.8, -3.8],
      zoom: 1.9,
      offset: [210, 0],
    });
  });

  // Sama dengan `@media (max-width: 720px)`: 720 ikut HP.
  it.each([720, 412])("lebar %i (HP): zoom 1.5, digeser ke atas setengah tinggi Sheet", (lebar) => {
    expect(bidikBenda("hp", { lebar, tinggiSheet: 560 })).toEqual({
      target: [0.1, 2.5, -3.4],
      zoom: 1.5,
      offset: [0, 280],
    });
  });

  it("lebar 721 masih desktop", () => {
    expect(bidikBenda("hp", { lebar: 721, tinggiSheet: 560 }).offset).toEqual([210, 0]);
  });
});

// Proyeksi ortografis sederhana, setara three + setViewOffset(W, H, offX, offY, W, H).
// Hanya untuk tes: memastikan bidikan benar-benar menaruh Benda di luar Sheet.
function keLayar(titik: V3, bidikan: Bidikan, lebar: number, tinggi: number): [number, number] {
  const norm = (v: V3): V3 => {
    const p = Math.hypot(...v);
    return [v[0] / p, v[1] / p, v[2] / p];
  };
  const silang = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const titikKali = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const keKamera = norm(OFFSET_KAMERA);
  const kanan = norm(silang([0, 1, 0], keKamera));
  const atas = silang(keKamera, kanan);
  const d: V3 = [titik[0] - bidikan.target[0], titik[1] - bidikan.target[1], titik[2] - bidikan.target[2]];
  const f = frustumIso(lebar, tinggi);
  const pxPerUnit = (lebar * bidikan.zoom) / (f.right - f.left);
  return [
    lebar / 2 + titikKali(d, kanan) * pxPerUnit - bidikan.offset[0],
    tinggi / 2 - titikKali(d, atas) * pxPerUnit - bidikan.offset[1],
  ];
}

// Benda di tepi Kamar (Peta ekspedisi, Rak grimoire) paling berisiko; semua Benda ikut dicek.
// Layar: desktop umum, desktop tersempit, tablet potret (HP), Pixel 7. Sheet HP = max-height 64%.
describe.each([
  { lebar: 1280, tinggi: 720 },
  { lebar: 721, tinggi: 600 },
  { lebar: 720, tinggi: 1280 },
  { lebar: 412, tinggi: 915 },
])("layar $lebar×$tinggi", ({ lebar, tinggi }) => {
  const hp = lebar <= 720;
  const tinggiSheet = hp ? tinggi * 0.64 : tinggi;
  const area = hp ? { kanan: lebar, bawah: tinggi - tinggiSheet } : { kanan: lebar - 420, bawah: tinggi };

  it.each(BENDA)("%s dan Label-nya tidak tertutup Sheet", (benda) => {
    const bidikan = bidikBenda(benda, { lebar, tinggiSheet });
    for (const titik of [DATA_BENDA[benda].fokus, DATA_BENDA[benda].hot]) {
      const [x, y] = keLayar(titik, bidikan, lebar, tinggi);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(area.kanan);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(area.bawah);
    }
  });
});
