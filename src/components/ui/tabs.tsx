interface TabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  items: { value: T; label: string; count?: number }[];
  label: string;
}

export function Tabs<T extends string>({ value, onChange, items, label }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex w-full sm:w-fit gap-1 p-1.5 rounded-full bg-track">
      {items.map((i) => (
        <button
          key={i.value}
          type="button"
          aria-pressed={value === i.value}
          onClick={() => onChange(i.value)}
          className={`tekan flex-1 sm:flex-none min-h-11 px-3 sm:px-5 rounded-full text-sm font-bold whitespace-nowrap ${
            value === i.value ? "bg-card-surface text-brand-ink shadow-[0_2px_8px_rgba(31,29,43,.1)]" : "text-text-secondary"
          }`}
        >
          {i.label}
          {i.count !== undefined && ` (${i.count})`}
        </button>
      ))}
    </div>
  );
}
