import type { Project } from "@/content";
import { Ikon } from "./Ikon";
import s from "./Daftar.module.css";

const LABEL_STATUS = { "in-use": "In use, still in development", "in-development": "In development" } as const;

export function IsiProject({ section }: { section: Project }) {
  return (
    <div className={s.stack}>
      {section.daftar.map((p) => (
        <article key={p.nama} className={s.card}>
          <div className={s.txt}>
            <h3 className="title-medium">{p.nama}</h3>
            <span className="label-medium muted">{LABEL_STATUS[p.status]}</span>
          </div>
          <p className="body-medium muted">{p.deskripsi}</p>
          <p className="body-medium">Built with {p.stack.join(", ")}</p>
          <div className={s.cardActions}>
            {[p.repo, p.demo].filter((t) => t !== undefined).map((t) => (
              <a key={t.href} className={`${s.btn} ${s.text} sl`} href={t.href} target="_blank" rel="noopener">
                <Ikon nama="open" />
                {t.label}
              </a>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
