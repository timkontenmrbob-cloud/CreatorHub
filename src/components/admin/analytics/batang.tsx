/** Grafik batang mendatar. Yang terbesar berwarna brand, sisanya lebih muda. */
export function Batang({ isi }: { isi: { label: string; nilai: number; teks: string }[] }) {
  const besar = Math.max(1, ...isi.map((i) => i.nilai));
  return (
    <ul className="flex flex-col gap-3.5">
      {isi.map((i) => (
        <li key={i.label}>
          <div className="flex justify-between gap-3 mb-1.5">
            <span className="font-semibold">{i.label}</span>
            <b className="tabular-nums">{i.teks}</b>
          </div>
          <div className="h-3 rounded-full bg-track overflow-hidden">
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{ width: `${(i.nilai / besar) * 100}%`, background: i.nilai === besar ? "var(--brand)" : "var(--aksen)" }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
