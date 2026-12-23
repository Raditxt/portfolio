import Image from "next/image";
import type { ReactNode } from "react";
import logo from "@/app/icon.svg";
import { profil } from "@/content";
import s from "./Bingkai.module.css";

/** Bingkai Kamar: `main` selayar penuh dengan HUD nama. Ikut dirender di server, jadi nama tampil sebelum Kamar dimuat. */
export function Bingkai({ siap = false, children }: { siap?: boolean; children?: ReactNode }) {
  return (
    <main
      className={s.bingkai}
      aria-label="Raditya's 3D room in a fortress at dusk. Drag to rotate, click an object to open a section."
      data-kamar-siap={siap ? "" : undefined}
    >
      <header className={s.hud}>
        <Image src={logo} alt="" width={40} height={40} />
        <div>
          <h1 className="title-medium">{profil.nama}</h1>
          <p className="label-medium muted">{profil.subjudul}</p>
        </div>
      </header>
      {children}
      <p className={`${s.tirai} label-large`} role="status">
        Lighting the lanterns…
      </p>
    </main>
  );
}
