// Cahaya legacy three r128 → cahaya fisik 0.187. Lihat ADR 0004.

/** r128 legacy mengalikan irradiance dengan π; cahaya fisik tidak. */
export function intensitasR128(i: number): number {
  return i * Math.PI;
}

/**
 * r128 legacy: falloff (1 − r/d)². 0.187 dengan decay 0: (1 − (r/d′)⁴)².
 * d′ = 0.459·d adalah fit kuadrat terkecil kedua kurva untuk r ∈ [0, 1.5d].
 */
export function jarakR128(d: number): number {
  return d * 0.459;
}

/** Decay yang dipakai bersama `jarakR128`. */
export const DECAY_R128 = 0;
