// Panel isi satu Section (issue 06). Non-modal: Kamar tetap bisa diputar.
import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { IsiSection } from "@/components/Daftar/IsiSection";
import { Ikon } from "@/components/Daftar/Ikon";
import { sections } from "@/content";
import { type BendaId, DATA_BENDA, sectionDariBenda } from "@/kamar/benda";
import s from "./Sheet.module.css";

export function Sheet({ benda, tutup }: { benda: BendaId; tutup: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tombolTutup = useRef<HTMLButtonElement>(null);
  const idJudul = useId();
  const section = sections.find((x) => x.id === sectionDariBenda(benda))!;

  useLayoutEffect(() => {
    dialog.current!.show();
    tombolTutup.current!.focus({ preventScroll: true });
  }, [benda]);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") tutup();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [tutup]);

  return (
    <dialog ref={dialog} className={s.sheet} aria-labelledby={idJudul}>
      <div className={s.handle} />
      <div className={s.kepala}>
        <span className={`label-large ${s.benda}`}>{DATA_BENDA[benda].nama}</span>
        <button ref={tombolTutup} type="button" className={`${s.tutup} sl`} aria-label="Close" onClick={tutup}>
          <Ikon nama="close" />
        </button>
      </div>
      {/* key: ganti Section mengembalikan gulungan ke atas. */}
      <div key={benda} className={s.isi}>
        <h2 id={idJudul} className="headline-small">
          {section.judul}
        </h2>
        <IsiSection section={section} />
      </div>
    </dialog>
  );
}
