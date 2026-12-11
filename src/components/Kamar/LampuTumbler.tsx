// Campuran mati→nyala: min(1, fairy/1.4)·(0.85 + 0.15·sin), fairy Sore 0.7, sin 0 → 0.425.
import { useMemo } from "react";
import { Color } from "three";
import type { V3 } from "@/kamar/kamera";
import { WARNA_DEKORASI } from "@/kamar/palet";
import { LampuTitik } from "./bentuk";

const FAIRY_SORE = 0.7;
const CAMPUR_SORE = Math.min(1, FAIRY_SORE / 1.4) * 0.85;

/** Intensitas fairy·0.55; jarak di-tune 7 → 10 (ADR 0004). */
const CAHAYA: V3[] = [
  [-2.4, 4.5, -4.3],
  [2.4, 4.5, -4.3],
  [-4.3, 4.5, 1.5],
];

function letakBohlam(): V3[] {
  const hasil: V3[] = [];
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    hasil.push([-4.6 + t * 9.2, 4.86 - Math.sin(t * Math.PI * 3) ** 2 * 0.25, -4.86]);
  }
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    hasil.push([-4.86, 4.86 - Math.sin(t * Math.PI * 2.5) ** 2 * 0.25, -4.6 + t * 8.6]);
  }
  return hasil;
}

export function LampuTumbler() {
  const bohlam = useMemo(() => letakBohlam(), []);
  const warna = useMemo(
    () => new Color(WARNA_DEKORASI.bohlamMati).lerp(new Color(WARNA_DEKORASI.bohlamNyala), CAMPUR_SORE),
    [],
  );
  return (
    <group>
      {bohlam.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.06, 6, 6]} />
          <meshBasicMaterial color={warna} />
        </mesh>
      ))}
      {CAHAYA.map((p) => (
        <LampuTitik key={p.join()} warna={WARNA_DEKORASI.bohlamNyala} intensitas={FAIRY_SORE * 0.55} jarak={10} position={p} />
      ))}
    </group>
  );
}
