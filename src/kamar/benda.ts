import type { Section } from "@/content";
import { type Bidikan, frustumIso, pembesaranPotret, type V3 } from "./kamera";

export const BENDA = ["jendela", "petaEkspedisi", "laptop", "rakGrimoire", "hp"] as const;
export type BendaId = (typeof BENDA)[number];

type DataBenda = {
  nama: string;
  section: Section["id"];
  hot: V3;
  offset: readonly [x: number, y: number];
  fokus: V3;
};

export const DATA_BENDA: Record<BendaId, DataBenda> = {
  jendela: { nama: "Window", section: "tentang", hot: [-2.1, 4.95, -4.9], offset: [0, 0], fokus: [-2.1, 3.4, -4.6] },
  petaEkspedisi: { nama: "Expedition map", section: "pengalaman", hot: [-4.85, 4.5, 3.0], offset: [14, 0], fokus: [-4.4, 3.4, 3.0] },
  laptop: { nama: "Laptop", section: "project", hot: [1.15, 3.55, -3.95], offset: [14, -24], fokus: [1.15, 2.8, -3.8] },
  rakGrimoire: { nama: "Grimoire shelf", section: "skill", hot: [-4.5, 4.95, -1.4], offset: [24, 0], fokus: [-4.3, 2.4, -1.4] },
  hp: { nama: "Phone", section: "kontak", hot: [-0.1, 2.75, -3.45], offset: [0, 0], fokus: [0.1, 2.5, -3.4] },
};

export function sectionDariBenda(benda: BendaId): Section["id"] {
  return DATA_BENDA[benda].section;
}

/** Angka Sheet dari `Sheet.module.css`: lebar samping di desktop, dan batas lebar layar HP (Sheet dari bawah). */
const LEBAR_SHEET = 420;
const BATAS_HP = 720;
// Besar Benda saat difokus di layar potret, relatif terhadap Kamar pas-lebar. Sama dengan pembesaran
// potret: kamera hanya bergeser, tidak memperbesar lagi, supaya Label Benda tinggi (Certifications) tetap di layar.
const ZOOM_FOKUS_POTRET = 1.6;

export function bidikBenda(benda: BendaId, layar: { lebar: number; tinggi: number; tinggiSheet: number }): Bidikan {
  const target = DATA_BENDA[benda].fokus;
  // Geser setengah ukuran Sheet: tengah area yang tidak tertutup Sheet jadi tengah bidikan.
  const bidikan: Bidikan =
    layar.lebar <= BATAS_HP
      ? { target, zoom: 1.5, offset: [0, layar.tinggiSheet / 2] }
      : { target, zoom: 1.9, offset: [LEBAR_SHEET / 2, 0] };
  // Di layar potret Kamar sudah dibesarkan; zoom bidikan dibagi pembesaran itu supaya Benda tidak
  // membesar berlipat dan Label-nya tetap di layar. Frustum juga tidak berpusat di target, jadi digeser balik.
  const pembesaran = pembesaranPotret(layar.lebar, layar.tinggi);
  if (pembesaran !== 1) bidikan.zoom = ZOOM_FOKUS_POTRET / pembesaran;
  const f = frustumIso(layar.lebar, layar.tinggi);
  const tengah = (f.left + f.right) / 2;
  if (tengah === 0) return bidikan;
  const pxPerUnit = (layar.lebar * bidikan.zoom) / (f.right - f.left);
  return { ...bidikan, offset: [bidikan.offset[0] - tengah * pxPerUnit, bidikan.offset[1]] };
}

// Setengah Label terlebar (Experience, 108 px) ditambah offset dan jarak napas.
const TEPI_LABEL = 64;

/**
 * Posisi x Label di layar. Di layar potret Kamar sengaja terpotong, jadi Label Benda di luar layar ditahan
 * di tepi supaya tetap bisa diklik. Di layar lain tidak dijepit.
 */
export function jepitLabel(x: number, lebar: number, tinggi: number): number {
  if (pembesaranPotret(lebar, tinggi) === 1) return x;
  return Math.min(Math.max(x, TEPI_LABEL), lebar - TEPI_LABEL);
}
