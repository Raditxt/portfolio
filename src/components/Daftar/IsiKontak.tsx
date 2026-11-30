import type { Kontak } from "@/content";
import { Ikon } from "./Ikon";
import { TombolSalin } from "./TombolSalin";
import s from "./Daftar.module.css";

export function IsiKontak({ section }: { section: Kontak }) {
  const freelance = section.freelance.filter((f) => f.href !== undefined);
  return (
    <>
      <p className="body-large muted">{section.ringkasan}</p>
      <div className={s.list}>
        <div className={s.li}>
          <div className={s.txt}>
            <span className="label-medium muted">Email</span>
            <code>{section.email}</code>
          </div>
          <TombolSalin teks={section.email} label="email" />
        </div>
        {section.tautan.map((t) => (
          <div key={t.href} className={s.li}>
            <div className={s.txt}>
              <span className="label-medium muted">{t.label}</span>
              <code>{t.href.replace(/^https:\/\/(www\.)?/, "")}</code>
            </div>
            <a className={`${s.iconBtn} sl`} href={t.href} target="_blank" rel="noopener" aria-label={`Open ${t.label}`}>
              <Ikon nama="open" />
            </a>
          </div>
        ))}
      </div>
      {freelance.length > 0 && (
        <div className={s.group}>
          <h3 className="title-small muted">Also available for freelance work</h3>
          <div className={s.cardActions}>
            {freelance.map((f) => (
              <a key={f.nama} className={`${s.btn} ${s.text} sl`} href={f.href} target="_blank" rel="noopener">
                <Ikon nama="open" />
                {f.nama}
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
