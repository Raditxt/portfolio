"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Daftar } from "@/components/Daftar/Daftar";
import { profil } from "@/content";
import { adaWebGL } from "@/kamar/webgl";
import { Bingkai } from "./Bingkai";

const KamarGagal = () => <Daftar catatan={profil.catatanGagalMuat} />;
const jeda = () => new Promise((lanjut) => setTimeout(lanjut));

// import() harus di dalam dynamic(), supaya Next.js bisa mengaitkannya untuk preload.
// three dan R3F dijalankan dulu dengan jeda; kalau ikut di "./Kamar", semuanya jadi satu tugas panjang di thread utama.
const Kamar = dynamic(
  async () => {
    try {
      await import("three");
      await jeda();
      await import("@react-three/fiber");
      await jeda();
      return await import("./Kamar");
    } catch (galat) {
      console.error(galat);
      return { default: KamarGagal };
    }
  },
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

const BATAS_TUNGGU_MS = 1000;

/** true setelah isi halaman pertama kali tampil di layar, atau setelah batas tunggu kalau browser tidak melaporkannya. */
function useSudahTampil(): boolean {
  const [sudah, setSudah] = useState(false);
  useEffect(() => {
    const tandai = () => setSudah(true);
    const pengamat = new PerformanceObserver((daftar) => {
      if (daftar.getEntriesByName("first-contentful-paint").length) tandai();
    });
    pengamat.observe({ type: "paint", buffered: true });
    const batas = setTimeout(tandai, BATAS_TUNGGU_MS);
    return () => {
      pengamat.disconnect();
      clearTimeout(batas);
    };
  }, []);
  return sudah;
}

/**
 * Kamar kalau browser punya WebGL 2, kalau tidak Daftar dengan catatan fallback.
 * Kalau berkas Kamar gagal diunduh: Daftar dengan catatan lain.
 * Berkas Kamar baru diminta setelah nama di Bingkai tampil, supaya tidak berebut thread utama.
 * Hash `#daftar` selalu menampilkan Daftar. Di server belum dicek: Bingkai dengan teks muat.
 */
export function KamarMuat() {
  const bisa = useSyncExternalStore(tanpaLangganan, cekWebGL, () => null);
  const daftar = useSyncExternalStore(langgananHash, mintaDaftar, () => false);
  const tampil = useSudahTampil();
  if (bisa === null) return <Bingkai />;
  if (!bisa) return <Daftar catatan={profil.catatanDaftar} />;
  if (daftar) return <Daftar />;
  return tampil ? <Kamar /> : <Bingkai />;
}
