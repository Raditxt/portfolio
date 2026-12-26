import { useThree } from "@react-three/fiber";
import { useCallback } from "react";

/**
 * Kamar hanya digambar saat ada yang berubah (`frameloop="demand"`). Panggil ini untuk memulai gerak di `useFrame`;
 * selama bergerak, `useFrame` itu sendiri meminta frame berikutnya lewat `invalidate`.
 */
export function useBangunkan(): () => void {
  const get = useThree((s) => s.get);
  return useCallback(() => {
    const { clock, invalidate } = get();
    // Buang waktu selama diam; kalau tidak, dt frame pertama sepanjang jeda itu dan gerak langsung lompat ke tujuan.
    clock.getDelta();
    invalidate();
  }, [get]);
}
