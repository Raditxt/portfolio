type Titik = readonly [x: number, y: number];

/** Ambang prototipe: tepat 6 px masih klik. */
const AMBANG_PX = 6;

/** Pointer bergerak cukup jauh antara turun dan naik untuk dianggap memutar Kamar. */
export function adalahSeret(awal: Titik, akhir: Titik): boolean {
  return Math.hypot(akhir[0] - awal[0], akhir[1] - awal[1]) > AMBANG_PX;
}
