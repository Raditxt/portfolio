import { useFrame, useThree } from "@react-three/fiber";
import { Children, type ReactNode, startTransition, useEffect, useRef, useState } from "react";
import type { Mesh, Object3D } from "three";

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

/**
 * Harus anak terakhir di PasangBertahap: jalan setelah seluruh isi Kamar terpasang.
 * Shader dikompilasi di latar, lalu mesh digambar sedikit demi sedikit di kanvas tersembunyi,
 * karena frame pertama tiap mesh mengirim geometri dan teksturnya ke GPU.
 */
export function Persiapan({ mulai, selesai }: { mulai: () => void; selesai: () => void }) {
  const get = useThree((s) => s.get);
  const antrean = useRef<Object3D[] | null>(null);

  useEffect(() => {
    let batal = false;
    const { gl, scene, camera } = get();
    gl.domElement.style.visibility = "hidden";
    gl.compileAsync(scene, camera).then(() => {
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

  useFrame(({ gl }) => {
    if (!antrean.current) return;
    if (antrean.current.length === 0) {
      antrean.current = null;
      gl.domElement.style.visibility = "";
      selesai();
      return;
    }
    for (const m of antrean.current.splice(0, MESH_PER_FRAME)) m.visible = true;
  });
  return null;
}
