import s from "./Daftar.module.css";

export function Chips({ item, mono }: { item: string[]; mono?: boolean }) {
  return (
    <div className={s.chips}>
      {item.map((x) => (
        <span key={x} className={mono ? `${s.chip} ${s.mono}` : s.chip}>
          {x}
        </span>
      ))}
    </div>
  );
}
