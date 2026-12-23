"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { Daftar } from "@/components/Daftar/Daftar";
import { profil } from "@/content";
import { adaWebGL } from "@/kamar/webgl";
import { Bingkai } from "./Bingkai";

const KamarGagal = () => <Daftar catatan={profil.catatanGagalMuat} />;
// import() harus di dalam dynamic(), supaya Next.js bisa mengaitkannya untuk preload.
const Kamar = dynamic(
  () =>
    import("./Kamar").catch((galat) => {
      console.error(galat);
      return { default: KamarGagal };
    }),
  { ssr: false, loading: () => <Bingkai /> },
);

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
 * Kalau berkas Kamar gagal diunduh: Daftar dengan catatan lain.
 * Hash `#daftar` selalu menampilkan Daftar. Di server belum dicek: Bingkai dengan teks muat.
 */
export function KamarMuat() {
  const bisa = useSyncExternalStore(tanpaLangganan, cekWebGL, () => null);
  const daftar = useSyncExternalStore(langgananHash, mintaDaftar, () => false);
  if (bisa === null) return <Bingkai />;
  if (!bisa) return <Daftar catatan={profil.catatanDaftar} />;
  return daftar ? <Daftar /> : <Kamar />;
}
