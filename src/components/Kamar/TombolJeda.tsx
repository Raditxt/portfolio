import { Ikon } from "@/components/Daftar/Ikon";
import s from "./TombolJeda.module.css";

/** Menjeda dan melanjutkan gerakan Latar. */
export function TombolJeda({ dijeda, ubah }: { dijeda: boolean; ubah: () => void }) {
  return (
    <button
      type="button"
      className={`${s.jeda} sl`}
      aria-label={dijeda ? "Resume background motion" : "Pause background motion"}
      onClick={ubah}
    >
      <Ikon nama={dijeda ? "play" : "pause"} />
    </button>
  );
}
