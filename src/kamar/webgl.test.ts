import { describe, expect, it, vi } from "vitest";
import { adaWebGL } from "./webgl";

const konteks = () => {
  const loseContext = vi.fn();
  return { loseContext, ctx: { getExtension: (nama: string) => (nama === "WEBGL_lose_context" ? { loseContext } : null) } };
};

describe("adaWebGL", () => {
  it("true kalau kanvas memberi konteks webgl2", () => {
    const { ctx } = konteks();
    expect(adaWebGL(() => ({ getContext: (id) => (id === "webgl2" ? ctx : null) }))).toBe(true);
  });

  it("false kalau getContext memberi null", () => {
    expect(adaWebGL(() => ({ getContext: () => null }))).toBe(false);
  });

  // three r163+ menolak WebGL 1, jadi Kamar tetap tidak bisa tampil.
  it("false kalau hanya WebGL 1 yang ada", () => {
    const { ctx } = konteks();
    expect(adaWebGL(() => ({ getContext: (id) => (id === "webgl" ? ctx : null) }))).toBe(false);
  });

  it("false kalau getContext melempar error", () => {
    const kanvas = {
      getContext: () => {
        throw new Error("diblokir");
      },
    };
    expect(adaWebGL(() => kanvas)).toBe(false);
  });

  it("false kalau membuat kanvas melempar error", () => {
    expect(
      adaWebGL(() => {
        throw new Error("tanpa DOM");
      }),
    ).toBe(false);
  });

  // Browser membatasi jumlah konteks WebGL; konteks uji tidak boleh ikut memakan jatah Canvas Kamar.
  it("melepas konteks uji setelah dicek", () => {
    const { ctx, loseContext } = konteks();
    adaWebGL(() => ({ getContext: () => ctx }));
    expect(loseContext).toHaveBeenCalledOnce();
  });
});
