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

const langgananHash = (ubah: () => void) => {
  window.addEventListener("hashchange", ubah);
  return () => window.removeEventListener("hashchange", ubah);
};
const mintaDaftar = () => window.location.hash === "#daftar";

/**
 * Kamar kalau browser punya WebGL 2, kalau tidak Daftar dengan catatan fallback.
 * Hash `#daftar` selalu menampilkan Daftar. Di server belum dicek: kosong.
 */
export function KamarMuat() {
  const bisa = useSyncExternalStore(tanpaLangganan, cekWebGL, () => null);
  const daftar = useSyncExternalStore(langgananHash, mintaDaftar, () => false);
  if (bisa === null) return null;
  if (!bisa) return <Daftar catatan={profil.catatanDaftar} />;
  return daftar ? <Daftar /> : <Kamar />;
}
