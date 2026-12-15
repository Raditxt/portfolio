type KonteksUji = { getExtension(nama: string): { loseContext(): void } | null };
type KanvasUji = { getContext(id: string): unknown };

/**
 * Apakah browser bisa menggambar Kamar. Yang dicek WebGL 2, karena three sejak r163 menolak WebGL 1.
 * `buatKanvas` disuntikkan supaya bisa diuji tanpa DOM; di browser: `() => document.createElement("canvas")`.
 */
export function adaWebGL(buatKanvas: () => KanvasUji): boolean {
  try {
    const ctx = buatKanvas().getContext("webgl2") as KonteksUji | null;
    if (!ctx) return false;
    ctx.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
