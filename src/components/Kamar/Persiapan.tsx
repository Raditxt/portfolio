import { useFrame, useThree } from "@react-three/fiber";
import { Children, type ReactNode, startTransition, useEffect, useRef, useState } from "react";
import type { Camera, Material, Mesh, Object3D, Scene, WebGLRenderer } from "three";

/** Pasang anak satu per satu, supaya thread utama tidak tertahan satu tugas panjang. */
export function PasangBertahap({ children }: { children: ReactNode }) {
  const anak = Children.toArray(children);
  const [jumlah, setJumlah] = useState(0);
  const total = anak.length;
  useEffect(() => {
    if (jumlah < total) startTransition(() => setJumlah(jumlah + 1));
  }, [jumlah, total]);
  return anak.slice(0, jumlah);
}

const MESH_PER_FRAME = 20;
const MS_PER_GILIRAN = 8;
const SELESAI = -1;

/** Kompilasi shader satu mesh per bahan, dengan jeda, supaya thread utama tidak tertahan satu tugas panjang. */
async function kompilasiBertahap(gl: WebGLRenderer, scene: Scene, camera: Camera, batal: () => boolean) {
  const wakil = new Map<Material, Mesh>();
  scene.traverseVisible((o) => {
    const mesh = o as Mesh;
    if (mesh.isMesh) wakil.set(mesh.material as Material, mesh);
  });
  const siap: Promise<unknown>[] = [];
  let mulai = performance.now();
  for (const mesh of wakil.values()) {
    siap.push(gl.compileAsync(mesh, camera, scene));
    if (performance.now() - mulai < MS_PER_GILIRAN) continue;
    await new Promise((lanjut) => setTimeout(lanjut));
    if (batal()) return;
    mulai = performance.now();
  }
  await Promise.all(siap);
}

/**
 * Harus anak terakhir di PasangBertahap: jalan setelah seluruh isi Kamar terpasang.
 * Shader dikompilasi di latar, lalu mesh digambar bergiliran di kanvas tersembunyi,
 * karena frame pertama tiap mesh mengirim geometri dan teksturnya ke GPU.
 */
export function Persiapan({ mulai, selesai }: { mulai: () => void; selesai: () => void }) {
  const get = useThree((s) => s.get);
  const antrean = useRef<Object3D[] | null>(null);
  const urutan = useRef(0);

  useEffect(() => {
    let batal = false;
    const { gl, scene, camera } = get();
    gl.domElement.style.visibility = "hidden";
    kompilasiBertahap(gl, scene, camera, () => batal).then(() => {
      if (batal) return;
      const mesh: Object3D[] = [];
      // Mesh saja, bukan grup: lampu yang ikut tersembunyi mengubah jumlah lampu dan memaksa kompilasi ulang.
      scene.traverseVisible((o) => {
        if ((o as Mesh).isMesh) mesh.push(o);
      });
      for (const m of mesh) m.visible = false;
      antrean.current = mesh;
      mulai();
    });
    return () => {
      batal = true;
    };
  }, [get, mulai]);

  // Kanvas hanya digambar saat diminta; setelah konteks WebGL pulih isinya kosong.
  useEffect(() => {
    const { gl, invalidate } = get();
    const pulih = () => invalidate();
    gl.domElement.addEventListener("webglcontextrestored", pulih);
    return () => gl.domElement.removeEventListener("webglcontextrestored", pulih);
  }, [get]);

  useFrame(({ gl, invalidate }) => {
    const mesh = antrean.current;
    if (!mesh) return;
    const awal = urutan.current;
    if (awal === SELESAI) {
      antrean.current = null;
      gl.domElement.style.visibility = "";
      selesai();
      return;
    }
    invalidate();
    // Mesh yang sudah digambar disembunyikan lagi supaya tidak digambar ulang tiap giliran; frame terakhir menampilkan semuanya.
    const semua = awal >= mesh.length;
    mesh.forEach((m, i) => (m.visible = semua || (i >= awal && i < awal + MESH_PER_FRAME)));
    urutan.current = semua ? SELESAI : awal + MESH_PER_FRAME;
  });
  return null;
}
