import { Html } from "@react-three/drei/web/Html";
import { useThree } from "@react-three/fiber";
import { type RefCallback, type SyntheticEvent, useMemo } from "react";
import { type Camera, type Object3D, Vector3 } from "three";
import { sections } from "@/content";
import { type BendaId, DATA_BENDA, jepitLabel, sectionDariBenda } from "@/kamar/benda";
import s from "./Label.module.css";

// Supaya klik Label tidak memutar kamera. Hanya pointerdown: menghentikan move/up
// membuat putaran macet saat seret dilepas di atas Label.
const hentikan = (e: SyntheticEvent) => e.stopPropagation();

const posisi = new Vector3();
// Sama dengan bawaan drei Html, ditambah x dijepit ke dalam layar.
function posisiLabel(el: Object3D, camera: Camera, size: { width: number; height: number }): [number, number] {
  posisi.setFromMatrixPosition(el.matrixWorld).project(camera);
  const x = ((posisi.x + 1) / 2) * size.width;
  return [jepitLabel(x, size.width, size.height), ((1 - posisi.y) / 2) * size.height];
}

type Props = {
  benda: BendaId;
  aktif: boolean;
  buka: (benda: BendaId) => void;
  setHover: (benda: BendaId | null) => void;
  refTombol: RefCallback<HTMLButtonElement>;
};

export function Label({ benda, aktif, buka, setHover, refTombol }: Props) {
  const { nama, hot, offset } = DATA_BENDA[benda];
  const judul = sections.find((section) => section.id === sectionDariBenda(benda))!.judul;
  // Portal tetap: kalau target Html berganti, root React dibuat ulang dan isi Label pertama hilang.
  const canvas = useThree((state) => state.gl.domElement);
  const portal = useMemo(() => ({ current: canvas.parentElement! }), [canvas]);
  return (
    <Html position={hot} portal={portal} calculatePosition={posisiLabel}>
      <button
        ref={refTombol}
        type="button"
        className={aktif ? `${s.label} ${s.aktif}` : s.label}
        style={{ left: offset[0], top: offset[1] }}
        title={nama}
        aria-label={`Open ${judul}`}
        onClick={(e) => {
          e.stopPropagation();
          buka(benda);
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(benda)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
        onPointerDown={hentikan}
      >
        <span className={s.titik} />
        {judul}
      </button>
    </Html>
  );
}
