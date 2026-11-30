import type { Project } from "@/content";
import { Ikon } from "./Ikon";
import { Chips } from "./IsiChips";
import s from "./Daftar.module.css";

const LABEL_STATUS = { "in-use": "In daily use", "in-development": "In development" } as const;

export function IsiProject({ section }: { section: Project }) {
  return (
    <div className={s.stack}>
      {section.daftar.map((p) => (
        <div key={p.nama} className={s.card}>
          <div className={s.cardTop}>
            <h3 className="title-medium">{p.nama}</h3>
            <span className={p.status === "in-use" ? s.badge : `${s.badge} ${s.done}`}>
              {LABEL_STATUS[p.status]}
            </span>
          </div>
          <p className="body-medium muted">{p.deskripsi}</p>
          <Chips item={p.stack} mono />
          <div className={s.cardActions}>
            {[p.repo, p.demo].filter((t) => t !== undefined).map((t) => (
              <a key={t.href} className={`${s.btn} ${s.text} sl`} href={t.href} target="_blank" rel="noopener">
                <Ikon nama="open" />
                {t.label}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
