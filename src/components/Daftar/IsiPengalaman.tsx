import type { Pengalaman } from "@/content";
import { LogoInstitusi } from "./LogoInstitusi";
import s from "./Daftar.module.css";

export function IsiPengalaman({ section }: { section: Pengalaman }) {
  return (
    <div className={s.stack}>
      {section.daftar.map((p) => (
        <article key={p.peran} className={s.card}>
          <div className={s.cardKepala}>
            <LogoInstitusi nama={p.organisasi} logo={p.logo} bentuk="kotak" />
            <div className={s.txt}>
              <h3 className="title-medium">{p.peran}</h3>
              <p className="body-medium">{p.organisasi}</p>
              <span className="label-medium muted">
                {p.periode} · {p.lokasi}
              </span>
            </div>
          </div>
          <p className="body-medium muted">{p.deskripsi}</p>
        </article>
      ))}
    </div>
  );
}
