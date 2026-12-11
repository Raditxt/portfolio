export type V3 = [number, number, number];
export type Frustum = { left: number; right: number; top: number; bottom: number };

export const HOME: V3 = [-0.3, 2.1, -0.4];
export const OFFSET_KAMERA: V3 = [13, 11, 13];
const VIEW = 11.5;
const BBOX_KAMAR: { min: V3; max: V3 } = { min: [-5.3, -0.4, -5.3], max: [5, 6, 5] };

function setengahLebarKamar(): number {
  const [ox, , oz] = OFFSET_KAMERA;
  const panjang = Math.hypot(oz, ox);
  const kanan: V3 = [oz / panjang, 0, -ox / panjang];
  let maks = 0;
  for (const x of [BBOX_KAMAR.min[0], BBOX_KAMAR.max[0]])
    for (const z of [BBOX_KAMAR.min[2], BBOX_KAMAR.max[2]]) {
      const proyeksi = (x - HOME[0]) * kanan[0] + (z - HOME[2]) * kanan[2];
      maks = Math.max(maks, Math.abs(proyeksi));
    }
  return maks;
}

const SETENGAH_LEBAR = setengahLebarKamar();

// Tinggi minimal VIEW; melebar saat layar sempit supaya kiri-kanan Kamar muat.
export function frustumIso(lebar: number, tinggi: number): Frustum {
  const a = lebar / tinggi;
  const h = Math.max(VIEW, (2 * SETENGAH_LEBAR) / a);
  return { left: (-h * a) / 2, right: (h * a) / 2, top: h / 2, bottom: -h / 2 };
}
