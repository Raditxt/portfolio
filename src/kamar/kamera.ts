export type V3 = [number, number, number];
export type Bidikan = { target: V3; zoom: number; offset: readonly [x: number, y: number] };
export type Frustum = { left: number; right: number; top: number; bottom: number };

export const HOME: V3 = [-0.3, 2.1, -0.4];
export const BIDIKAN_HOME: Bidikan = { target: HOME, zoom: 1, offset: [0, 0] };
export const ZOOM = { min: 0.75, maks: 2.6 } as const;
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

// Lerp 0,08 per frame di prototipe, dibuat setara 60 fps supaya di layar 90 Hz tidak lebih cepat.
export function faktorLerp(dt: number, gerakKurang: boolean): number {
  return gerakKurang ? 1 : 1 - 0.92 ** (dt * 60);
}

// Ambang 0,5 px dari prototipe: di bawahnya offset dianggap nol.
export const offsetNol = ([x, y]: Bidikan["offset"]) => Math.abs(x) < 0.5 && Math.abs(y) < 0.5;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function dekati(dari: Bidikan, ke: Bidikan, k: number): { bidikan: Bidikan; sampai: boolean } {
  const bidikan: Bidikan = {
    target: [lerp(dari.target[0], ke.target[0], k), lerp(dari.target[1], ke.target[1], k), lerp(dari.target[2], ke.target[2], k)],
    zoom: lerp(dari.zoom, ke.zoom, k),
    offset: [lerp(dari.offset[0], ke.offset[0], k), lerp(dari.offset[1], ke.offset[1], k)],
  };
  const [dx, dy, dz] = bidikan.target.map((v, i) => ke.target[i] - v);
  const sampai =
    Math.hypot(dx, dy, dz) < 0.01 &&
    Math.abs(ke.zoom - bidikan.zoom) < 0.005 &&
    offsetNol([ke.offset[0] - bidikan.offset[0], ke.offset[1] - bidikan.offset[1]]);
  return sampai ? { bidikan: ke, sampai } : { bidikan, sampai };
}
