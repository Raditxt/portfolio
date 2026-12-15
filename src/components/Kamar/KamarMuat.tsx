"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { Daftar } from "@/components/Daftar/Daftar";
import { profil } from "@/content";
import { adaWebGL } from "@/kamar/webgl";

const Kamar = dynamic(() => import("./Kamar"), { ssr: false });

// Dicek sekali per halaman; dukungan WebGL tidak berubah selama halaman terbuka.
let webgl: boolean | undefined;
const cekWebGL = () => (webgl ??= adaWebGL(() => document.createElement("canvas")));
const tanpaLangganan = () => () => {};

/** Kamar kalau browser punya WebGL 2, kalau tidak Daftar dengan catatan fallback. Di server belum dicek: kosong. */
export function KamarMuat() {
  const bisa = useSyncExternalStore(tanpaLangganan, cekWebGL, () => null);
  if (bisa === null) return null;
  return bisa ? <Kamar /> : <Daftar catatan={profil.catatanDaftar} />;
}
