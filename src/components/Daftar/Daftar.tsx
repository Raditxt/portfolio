import { profil, sections } from "@/content";
import { IsiSection } from "./IsiSection";
import s from "./Daftar.module.css";

export function Daftar({ catatan }: { catatan?: string }) {
  return (
    <main id="daftar" className={s.daftar}>
      <div className={s.isi}>
        <div className={s.cardTop}>
          <div>
            <h1 className="headline-small">{profil.nama}</h1>
            <p className="body-medium muted">{profil.subjudul}</p>
          </div>
          <a className={`${s.btn} ${s.tonal} sl`} href={profil.cv.href} target="_blank" rel="noopener">
            {profil.cv.label}
          </a>
        </div>
        {catatan && <p className={s.catatan}>{catatan}</p>}
        {sections.map((section) => (
          <section key={section.id} id={section.id}>
            <h2 className={`label-large ${s.judul}`}>{section.judul}</h2>
            <IsiSection section={section} />
          </section>
        ))}
      </div>
    </main>
  );
}
