type Titik = readonly [x: number, y: number];

/** Tepat 6 px masih klik. */
const AMBANG_PX = 6;

export function adalahSeret(awal: Titik, akhir: Titik): boolean {
  return Math.hypot(akhir[0] - awal[0], akhir[1] - awal[1]) > AMBANG_PX;
}
