import { useState } from 'react';

/** Campo numérico que permite borrar mientras se escribe y acepta coma o punto decimal. */
export function NumberInput({
  value,
  onChange,
  label,
  decimal = false,
  placeholder,
}: {
  value: number | null;
  onChange: (n: number | null) => void;
  label: string;
  decimal?: boolean;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      aria-label={label}
      inputMode={decimal ? 'decimal' : 'numeric'}
      placeholder={placeholder}
      value={draft ?? value ?? ''}
      onFocus={(e) => e.target.select()}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        const text = e.target.value.replace(',', '.');
        if (!(decimal ? /^\d{0,4}(\.\d{0,2})?$/ : /^\d{0,3}$/).test(text)) return;
        setDraft(text);
        onChange(text === '' || text === '.' ? null : Number(text));
      }}
    />
  );
}
