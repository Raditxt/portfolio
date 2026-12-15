import { describe, expect, it } from "vitest";
import { BENDA, DATA_BENDA, bidikBenda, jepitLabel, sectionDariBenda } from "./benda";
import { type Bidikan, OFFSET_KAMERA, frustumIso, type V3 } from "./kamera";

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
    expect(bidikBenda("laptop", { lebar: 1280, tinggi: 720, tinggiSheet: 0 })).toEqual({
      target: [1.15, 2.8, -3.8],
      zoom: 1.9,
      offset: [210, 0],
    });
  });

  // Sama dengan `@media (max-width: 720px)`: 720 ikut HP.
  it.each([720, 412])("lebar %i (HP): zoom 1.5, digeser ke atas setengah tinggi Sheet", (lebar) => {
    expect(bidikBenda("hp", { lebar, tinggi: lebar, tinggiSheet: 560 })).toEqual({
      target: [0.1, 2.5, -3.4],
      zoom: 1.5,
      offset: [0, 280],
    });
  });

  it("lebar 721 masih desktop", () => {
    expect(bidikBenda("hp", { lebar: 721, tinggi: 600, tinggiSheet: 560 }).offset).toEqual([210, 0]);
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
  // Seperti OrthographicCamera.updateProjectionMatrix: zoom berpusat di tengah frustum, yang di potret tidak di target.
  const f = frustumIso(lebar, tinggi);
  const pxPerUnit = (lebar * bidikan.zoom) / (f.right - f.left);
  const tengah: [number, number] = [(f.left + f.right) / 2, (f.top + f.bottom) / 2];
  return [
    lebar / 2 + (titikKali(d, kanan) - tengah[0]) * pxPerUnit - bidikan.offset[0],
    tinggi / 2 - (titikKali(d, atas) - tengah[1]) * pxPerUnit - bidikan.offset[1],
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
    const bidikan = bidikBenda(benda, { lebar, tinggi, tinggiSheet });
    for (const titik of [DATA_BENDA[benda].fokus, DATA_BENDA[benda].hot]) {
      const [x, y] = keLayar(titik, bidikan, lebar, tinggi);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(area.kanan);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(area.bawah);
    }
  });
});

// Di HP Kamar terpotong di kiri; Label Benda di luar layar ditahan di tepi supaya tetap bisa diklik.
describe("jepitLabel", () => {
  it("HP, di dalam layar: tidak berubah", () => {
    expect(jepitLabel(200, 412, 839)).toBe(200);
  });
  it("HP, lewat tepi kiri: ditahan 64 px dari kiri", () => {
    expect(jepitLabel(-149, 412, 839)).toBe(64);
  });
  it("HP, lewat tepi kanan: ditahan 64 px dari kanan", () => {
    expect(jepitLabel(500, 412, 839)).toBe(348);
  });
  it("desktop: tidak dijepit, Label Benda di luar layar saat fokus tetap di luar", () => {
    expect(jepitLabel(-149, 1280, 720)).toBe(-149);
  });
});
