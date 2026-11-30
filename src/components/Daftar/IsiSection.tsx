import type { Section } from "@/content";
import { IsiKontak } from "./IsiKontak";
import { IsiPengalaman } from "./IsiPengalaman";
import { IsiProject } from "./IsiProject";
import { IsiSkill } from "./IsiSkill";
import { IsiTentang } from "./IsiTentang";

/** Isi satu Section tanpa judulnya; dipakai Daftar dan Sheet. */
export function IsiSection({ section }: { section: Section }) {
  switch (section.id) {
    case "tentang":
      return <IsiTentang section={section} />;
    case "pengalaman":
      return <IsiPengalaman section={section} />;
    case "project":
      return <IsiProject section={section} />;
    case "skill":
      return <IsiSkill section={section} />;
    case "kontak":
      return <IsiKontak section={section} />;
  }
}
