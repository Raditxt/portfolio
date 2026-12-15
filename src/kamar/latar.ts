import type { Fase } from "@/time/fase";
import { PAL, rng } from "./palet";

export type Latar = {
  waktu: "siang" | "malam";
  warna: string;
  warnaGrid: string;
  burung: string | null;
  bintang: number;
  bintangJatuh: boolean;
};

// Warna dasar dari batu tembok Kamar (siang stoneL, malam stoneD) supaya latar tidak kontras dengan tembok.
// Grid sedikit lebih terang dari dasarnya, cukup untuk memberi tekstur tanpa ramai.
const SIANG: Latar = {
  waktu: "siang",
  warna: PAL.stoneL,
  warnaGrid: "#544E48",
  burung: PAL.stoneD,
  bintang: 0,
  bintangJatuh: false,
};
const MALAM: Latar = {
  waktu: "malam",
  warna: PAL.stoneD,
  warnaGrid: "#37332F",
  burung: null,
  bintang: 90,
  bintangJatuh: true,
};

export function latarDariFase(fase: Fase): Latar {
  return fase === "malam" || fase === "tengah-malam" ? MALAM : SIANG;
}

/** Posisi dalam persen layar, dengan seed tetap. */
export function posisiBintang(jumlah: number): { x: number; y: number }[] {
  const acak = rng(7);
  return Array.from({ length: jumlah }, () => ({ x: acak() * 100, y: acak() * 100 }));
}
