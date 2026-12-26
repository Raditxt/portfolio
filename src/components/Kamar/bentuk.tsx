import { useThree } from "@react-three/fiber";
import type { ReactNode } from "react";
import { MeshStandardMaterial, type WebGLRenderer } from "three";
import { DECAY_R128, intensitasR128, jarakR128 } from "@/kamar/cahaya";
import type { V3 } from "@/kamar/kamera";

export type OpsiBahan = { metalness?: number; roughness?: number };

type Ruang = { position: V3; rotation?: V3; children?: ReactNode };

// Satu bahan per warna dan opsi, dipakai bersama: tiap bahan baru menambah kerja three saat Kamar dimuat dan digambar.
// Per renderer, supaya Kamar yang dipasang ulang tidak memegang renderer lama.
const bahanPerRenderer = new WeakMap<WebGLRenderer, Map<string, MeshStandardMaterial>>();

/** Jangan ubah hasilnya: semua bentuk berwarna sama ikut berubah. */
function useBahan(warna: string, { metalness = 0, roughness = 0.85 }: OpsiBahan = {}): MeshStandardMaterial {
  const gl = useThree((s) => s.gl);
  let semua = bahanPerRenderer.get(gl);
  if (!semua) bahanPerRenderer.set(gl, (semua = new Map()));
  const kunci = `${warna}|${metalness}|${roughness}`;
  let bahan = semua.get(kunci);
  if (!bahan) semua.set(kunci, (bahan = new MeshStandardMaterial({ color: warna, flatShading: true, metalness, roughness })));
  return bahan;
}

export function Kotak({ ukuran, warna, opsi, position, rotation }: Ruang & { ukuran: V3; warna: string; opsi?: OpsiBahan }) {
  const bahan = useBahan(warna, opsi);
  return (
    <mesh position={position} rotation={rotation} material={bahan} castShadow receiveShadow>
      <boxGeometry args={ukuran} />
    </mesh>
  );
}

export function Silinder({
  atas,
  bawah,
  tinggi,
  segmen = 10,
  warna,
  opsi,
  position,
  rotation,
}: Ruang & { atas: number; bawah: number; tinggi: number; segmen?: number; warna: string; opsi?: OpsiBahan }) {
  const bahan = useBahan(warna, opsi);
  return (
    <mesh position={position} rotation={rotation} material={bahan} castShadow receiveShadow>
      <cylinderGeometry args={[atas, bawah, tinggi, segmen]} />
    </mesh>
  );
}

/** Angka r128 dikonversi (ADR 0004). */
export function LampuTitik({ warna, intensitas, jarak, position }: { warna: string; intensitas: number; jarak: number; position: V3 }) {
  return (
    <pointLight
      color={warna}
      intensity={intensitasR128(intensitas)}
      distance={jarakR128(jarak)}
      decay={DECAY_R128}
      position={position}
    />
  );
}
