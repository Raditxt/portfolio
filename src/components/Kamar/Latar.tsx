import { type CSSProperties, useMemo } from "react";
import { latarDariFase, posisiBintang } from "@/kamar/latar";
import s from "./Latar.module.css";
import { useFase } from "./useFase";

const ritme = (durasi: number, tunda: number) => ({ "--durasi": `${durasi}s`, "--tunda": `${tunda}s` }) as CSSProperties;

// Titik awal (persen layar) di sisi kiri dan kanan, yang kosong di desktop maupun HP; durasi beda supaya tidak terlihat berulang.
const BINTANG_JATUH = [
  { left: 97, top: 8, durasi: 7.5, tunda: 1 },
  { left: 24, top: 4, durasi: 9, tunda: 4 },
  { left: 95, top: 62, durasi: 11, tunda: 7 },
];

// Posisi relatif dari birds prototipe.
const KAWANAN = [
  { top: 14, durasi: 26, tunda: 2 },
  { top: 70, durasi: 34, tunda: 15 },
];
const BURUNG = [
  [0, 12],
  [25, 0],
  [55, 20],
];

function Kawanan({ warna }: { warna: string }) {
  return (
    <svg width="135" height="60" viewBox="-10 -10 90 40" aria-hidden>
      {BURUNG.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(1.6)`}>
          <path
            className={s.sayap}
            style={{ animationDelay: `${i * -0.13}s` }}
            d="M-8 0 Q-4 -5 0 0 Q4 -5 8 0"
            fill="none"
            stroke={warna}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

function Grid({ warna }: { warna: string }) {
  return (
    <svg className={s.grid} aria-hidden>
      <defs>
        <pattern id="grid-latar" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke={warna} strokeWidth={1} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid-latar)" />
    </svg>
  );
}

/** Latar di belakang canvas Kamar: siang (burung) atau malam (bintang dan bintang jatuh), dengan grid tipis. */
export function Latar({ dijeda }: { dijeda: boolean }) {
  const fase = useFase();
  const { waktu, warna, warnaGrid, bintang, bintangJatuh, burung } = latarDariFase(fase);
  const semuaBintang = useMemo(() => posisiBintang(bintang), [bintang]);

  return (
    <div className={dijeda ? `${s.latar} ${s.dijeda}` : s.latar} style={{ backgroundColor: warna }} data-fase={fase} data-waktu={waktu} aria-hidden>
      <Grid warna={warnaGrid} />
      {semuaBintang.map(({ x, y }, i) => (
        <span
          key={i}
          className={`${s.bintang} ${i % 3 ? "" : s.kecil} ${i % 4 ? "" : s.kelip}`}
          style={{ left: `${x}%`, top: `${y}%`, ...ritme(2 + (i % 5) * 0.6, (i % 7) * -0.5) }}
        />
      ))}
      {bintangJatuh &&
        BINTANG_JATUH.map(({ left, top, durasi, tunda }) => (
          <span key={left} className={s.jalur} style={{ left: `${left}%`, top: `${top}%` }}>
            <span className={s.jatuh} style={ritme(durasi, tunda)} />
          </span>
        ))}
      {burung &&
        KAWANAN.map(({ top, durasi, tunda }) => (
          <div key={top} className={s.kawanan} style={{ top: `${top}%`, ...ritme(durasi, tunda) }}>
            <Kawanan warna={burung} />
          </div>
        ))}
    </div>
  );
}
