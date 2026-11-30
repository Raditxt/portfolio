import type { Section } from "@/content";
import type { V3 } from "./kamera";

/** Kelima Benda. Urutannya sama dengan `ORDER` prototipe, dan menjadi urutan Tab Label. */
export const BENDA = ["jendela", "petaEkspedisi", "laptop", "rakGrimoire", "hp"] as const;
export type BendaId = (typeof BENDA)[number];

type DataBenda = {
  /** Nama Benda di UI (bahasa Inggris). */
  nama: string;
  section: Section["id"];
  /** Titik tambat Label di dunia 3D (`HOT` prototipe). */
  hot: V3;
  /** Geseran Label di layar (px, +x kanan, +y bawah) supaya tidak bertumpuk atau terpotong. */
  offset: readonly [x: number, y: number];
};

export const DATA_BENDA: Record<BendaId, DataBenda> = {
  jendela: { nama: "Window", section: "tentang", hot: [-2.1, 4.95, -4.9], offset: [0, 0] },
  petaEkspedisi: { nama: "Expedition map", section: "pengalaman", hot: [-4.85, 4.5, 3.0], offset: [14, 0] },
  laptop: { nama: "Laptop", section: "project", hot: [1.15, 3.55, -3.95], offset: [14, -24] },
  rakGrimoire: { nama: "Grimoire shelf", section: "skill", hot: [-4.5, 4.95, -1.4], offset: [0, 0] },
  hp: { nama: "Phone", section: "kontak", hot: [-0.1, 2.75, -3.45], offset: [0, 0] },
};

/** Section yang dibuka oleh satu Benda. */
export function sectionDariBenda(benda: BendaId): Section["id"] {
  return DATA_BENDA[benda].section;
}
