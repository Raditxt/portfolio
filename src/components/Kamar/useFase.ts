import { useEffect, useState } from "react";
import { type Fase, phaseOf } from "@/time/fase";
import { jamWita } from "@/time/jamWita";

function faseSekarang(): Fase {
  const { jam, menit } = jamWita(new Date());
  return phaseOf(jam, menit);
}

/** Fase menurut jam WITA, diperiksa ulang tiap 30 detik. */
export function useFase(): Fase {
  const [fase, setFase] = useState(faseSekarang);
  useEffect(() => {
    const id = setInterval(() => setFase(faseSekarang()), 30_000);
    return () => clearInterval(id);
  }, []);
  return fase;
}
