import type { Skill } from "@/content";
import s from "./Daftar.module.css";

export function IsiSkill({ section }: { section: Skill }) {
  return (
    <div className={s.group}>
      <p className="body-medium muted">Issued by {section.penerbitSertifikasi}</p>
      <div>
        {section.sertifikasi.map((c) => (
          <div key={c.nama} className={s.cert}>
            <span className="title-small">{c.nama}</span>
            <span className={`${s.bulan} muted`}>{c.bulan}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
