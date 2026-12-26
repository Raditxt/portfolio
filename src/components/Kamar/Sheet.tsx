// Non-modal supaya Kamar tetap bisa diputar.
import { useEffect, useId, useLayoutEffect, useRef } from "react";
import d from "@/components/Daftar/Daftar.module.css";
import { IsiSection } from "@/components/Daftar/IsiSection";
import { Ikon } from "@/components/Daftar/Ikon";
import { profil, sections } from "@/content";
import { type BendaId, DATA_BENDA, sectionDariBenda } from "@/kamar/benda";
import s from "./Sheet.module.css";

type PropsSheet = {
  benda: BendaId;
  tutup: () => void;
  ukur: (tinggi: number) => void;
};

export function Sheet({ benda, tutup, ukur }: PropsSheet) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tombolTutup = useRef<HTMLButtonElement>(null);
  const idJudul = useId();
  const section = sections.find((x) => x.id === sectionDariBenda(benda))!;

  useLayoutEffect(() => {
    dialog.current!.show();
    tombolTutup.current!.focus({ preventScroll: true });
  }, [benda]);

  // Tinggi bottom sheet mengikuti isi Section (max-height 64%).
  useLayoutEffect(() => {
    const el = dialog.current!;
    ukur(el.offsetHeight);
    const pengamat = new ResizeObserver(() => ukur(el.offsetHeight));
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [ukur]);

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
      {/* key: ganti Section → gulungan kembali ke atas. */}
      <div key={benda} className={s.isi}>
        <div className={d.cardTop}>
          <h2 id={idJudul} className="headline-small">
            {section.judul}
          </h2>
          {section.id === "tentang" && (
            <a className={`${d.btn} ${d.tonal} sl`} href={profil.cv.href} target="_blank" rel="noopener">
              {profil.cv.label}
            </a>
          )}
        </div>
        <IsiSection section={section} />
      </div>
    </dialog>
  );
}
