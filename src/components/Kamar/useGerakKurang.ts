import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const langgan = (ubah: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", ubah);
  return () => mq.removeEventListener("change", ubah);
};

/** true kalau pengunjung memilih prefers-reduced-motion; ikut berubah tanpa muat ulang. */
export function useGerakKurang(): boolean {
  return useSyncExternalStore(langgan, () => window.matchMedia(QUERY).matches, () => false);
}
