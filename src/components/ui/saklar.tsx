interface SaklarProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function Saklar({ label, checked, onChange, disabled }: SaklarProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="min-h-11 grid place-items-center shrink-0 disabled:opacity-50"
    >
      <span className={`block w-13.5 h-8 rounded-full p-1 transition-colors ${checked ? "bg-[#1E8E4E]" : "bg-[#8D8A99]"}`}>
        <span className={`block w-6 h-6 rounded-full bg-white transition-transform duration-300 ease-[var(--spring)] ${checked ? "translate-x-5.5" : ""}`} />
      </span>
    </button>
  );
}
