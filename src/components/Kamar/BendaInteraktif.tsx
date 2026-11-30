// Angkat dan picking Benda (issue 06). Angka dari docs/prototype/kamar-raditya.html.
import { useFrame, useThree } from "@react-three/fiber";
import { type ReactNode, type RefCallback, useEffect, useRef } from "react";
import { type Group, type Object3D, Raycaster, Vector2 } from "three";
import type { BendaId } from "@/kamar/benda";
import { adalahSeret } from "@/kamar/seret";
import { Label } from "./Label";

const TINGGI_ANGKAT = 0.12;

type PropsBenda = {
  benda: BendaId;
  /** Sedang di-hover, atau Sheet-nya terbuka. */
  aktif: boolean;
  buka: (benda: BendaId) => void;
  setHover: (benda: BendaId | null) => void;
  refLabel: RefCallback<HTMLButtonElement>;
  children: ReactNode;
};

/** Membungkus satu Benda: mengangkatnya saat aktif dan memasang Label-nya. */
export function BendaInteraktif({ benda, aktif, buka, setHover, refLabel, children }: PropsBenda) {
  const grup = useRef<Group>(null);

  useFrame((_, dt) => {
    const posisi = grup.current!.position;
    const tujuan = aktif ? TINGGI_ANGKAT : 0;
    const gerakKurang = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Lerp prototipe 0,15 per frame, disetarakan ke 60 fps.
    posisi.y += (tujuan - posisi.y) * (gerakKurang ? 1 : 1 - 0.85 ** (dt * 60));
  });

  return (
    <group ref={grup} userData={{ benda }}>
      {children}
      <Label benda={benda} aktif={aktif} buka={buka} setHover={setHover} refTombol={refLabel} />
    </group>
  );
}

function bendaDari(objek: Object3D | null): BendaId | null {
  for (let o = objek; o; o = o.parent) if (o.userData.benda) return o.userData.benda as BendaId;
  return null;
}

type PropsPicking = {
  setHover: (benda: BendaId | null) => void;
  /** Klik di canvas: Benda yang kena, atau null untuk area kosong. */
  klik: (benda: BendaId | null) => void;
  children: ReactNode;
};

/** Menerjemahkan pointer di canvas ke Benda. Hanya `children` yang diuji, jadi Dekorasi tidak menghalangi. */
export function Picking({ setHover, klik, children }: PropsPicking) {
  const grup = useRef<Group>(null);
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);
  // Elemen yang sama dengan OrbitControls.
  const elemen: HTMLElement | undefined = useThree((s) => s.events.connected);

  useEffect(() => {
    if (!elemen) return;
    const ray = new Raycaster();
    const kursor = new Vector2();
    let awal: [number, number] | null = null;
    let klikSah = false;

    const pick = (e: MouseEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      kursor.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(kursor, get().camera);
      return bendaDari(ray.intersectObject(grup.current!, true)[0]?.object ?? null);
    };
    const turun = (e: PointerEvent) => {
      // Jari kedua (cubit zoom) membatalkan klik jari pertama.
      awal = e.isPrimary ? [e.clientX, e.clientY] : null;
      klikSah = false;
    };
    const naik = (e: PointerEvent) => {
      klikSah = awal !== null && !adalahSeret(awal, [e.clientX, e.clientY]);
      awal = null;
    };
    // Dibuka di `click`, bukan `pointerup`: di layar sentuh `click` datang sesudahnya dan
    // akan mengenai Sheet yang baru muncul di bawah jari.
    const klikElemen = (e: MouseEvent) => {
      if (klikSah) klik(pick(e));
      klikSah = false;
    };
    const gerak = (e: PointerEvent) => {
      // Di atas Label, hover diatur Label sendiri.
      if (e.target !== gl.domElement || e.pointerType !== "mouse" || e.buttons) return;
      const benda = pick(e);
      gl.domElement.style.cursor = benda ? "pointer" : "grab";
      setHover(benda);
    };
    const keluar = () => setHover(null);

    elemen.addEventListener("pointerdown", turun);
    elemen.addEventListener("pointerup", naik);
    elemen.addEventListener("click", klikElemen);
    elemen.addEventListener("pointermove", gerak);
    elemen.addEventListener("pointerleave", keluar);
    return () => {
      elemen.removeEventListener("pointerdown", turun);
      elemen.removeEventListener("pointerup", naik);
      elemen.removeEventListener("click", klikElemen);
      elemen.removeEventListener("pointermove", gerak);
      elemen.removeEventListener("pointerleave", keluar);
    };
  }, [elemen, gl, get, setHover, klik]);

  return <group ref={grup}>{children}</group>;
}
