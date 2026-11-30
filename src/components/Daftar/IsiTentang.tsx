import type { Tentang } from "@/content";
import { LogoInstitusi } from "./LogoInstitusi";
import s from "./Daftar.module.css";

export function IsiTentang({ section }: { section: Tentang }) {
  return (
    <>
      <p className="body-large muted">{section.ringkasan}</p>
      <div className={s.list}>
        {section.pendidikan.map((p) => (
          <div key={p.sekolah} className={s.li}>
            <LogoInstitusi nama={p.sekolah} logo={p.logo} bentuk="bulat" />
            <div className={s.txt}>
              <span className="title-small">{p.sekolah}</span>
              <span className="body-medium muted">
                {[p.jurusan, p.periode, p.catatan].filter(Boolean).join(" · ")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
