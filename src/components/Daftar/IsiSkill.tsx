import type { Skill } from "@/content";
import { Chips } from "./IsiChips";
import s from "./Daftar.module.css";

export function IsiSkill({ section }: { section: Skill }) {
  return (
    <>
      {section.grup.map((g) => (
        <div key={g.nama} className={s.group}>
          <h3 className="title-small muted">{g.nama}</h3>
          <Chips item={g.item} />
        </div>
      ))}
      <div className={s.group}>
        <h3 className="title-small muted">Certifications · {section.penerbitSertifikasi}</h3>
        <div>
          {section.sertifikasi.map((c) => (
            <div key={c.nama} className={s.cert}>
              <span className="title-small">{c.nama}</span>
              <span className={s.bulan}>{c.bulan}</span>
              <p className="body-medium muted">{c.ringkas}</p>
            </div>
          ))}
        </div>
        <p className="body-medium muted">Also: {section.sertifikasiLain.join(", ")}.</p>
      </div>
    </>
  );
}
