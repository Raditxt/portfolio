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
  /** Titik yang ditatap kamera saat Sheet Benda ini terbuka (`FOCUS` prototipe). */
  fokus: V3;
};

export const DATA_BENDA: Record<BendaId, DataBenda> = {
  jendela: { nama: "Window", section: "tentang", hot: [-2.1, 4.95, -4.9], offset: [0, 0], fokus: [-2.1, 3.4, -4.6] },
  petaEkspedisi: { nama: "Expedition map", section: "pengalaman", hot: [-4.85, 4.5, 3.0], offset: [14, 0], fokus: [-4.4, 3.4, 3.0] },
  laptop: { nama: "Laptop", section: "project", hot: [1.15, 3.55, -3.95], offset: [14, -24], fokus: [1.15, 2.8, -3.8] },
  rakGrimoire: { nama: "Grimoire shelf", section: "skill", hot: [-4.5, 4.95, -1.4], offset: [0, 0], fokus: [-4.3, 2.4, -1.4] },
  hp: { nama: "Phone", section: "kontak", hot: [-0.1, 2.75, -3.45], offset: [0, 0], fokus: [0.1, 2.5, -3.4] },
};

/** Section yang dibuka oleh satu Benda. */
export function sectionDariBenda(benda: BendaId): Section["id"] {
  return DATA_BENDA[benda].section;
}

/** Angka Sheet dari `Sheet.module.css`: lebar samping di desktop, dan batas lebar layar HP (Sheet dari bawah). */
const LEBAR_SHEET = 420;
const BATAS_HP = 720;

export type Bidikan = { target: V3; zoom: number; offset: readonly [x: number, y: number] };

/** Ke mana kamera menatap, seberapa dekat, dan seberapa jauh gambar digeser (px) saat Sheet Benda terbuka. */
export function bidikBenda(benda: BendaId, layar: { lebar: number; tinggiSheet: number }): Bidikan {
  const target = DATA_BENDA[benda].fokus;
  // Geser setengah ukuran Sheet: tengah area yang tidak tertutup Sheet jadi tengah bidikan.
  if (layar.lebar <= BATAS_HP) return { target, zoom: 1.5, offset: [0, layar.tinggiSheet / 2] };
  return { target, zoom: 1.9, offset: [LEBAR_SHEET / 2, 0] };
}
