import React from 'react';
import { formatThousandsId } from '../../utils/helpers';

interface RupiahInputProps {
  value: number;
  onChange: (nextValue: number) => void;
  id?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

/**
 * Formatted Indonesian Rupiah numeric input:
 * - Accepts any exact amount (e.g. 112.000, 87.500, 150.000) without forced rounding steps.
 * - Automatically inserts Indonesian thousand-separator dots while typing.
 */
export function RupiahInput({
  value,
  onChange,
  id,
  placeholder = 'Contoh: 112.000',
  required = false,
  className = '',
}: RupiahInputProps) {
  const displayValue = value > 0 ? formatThousandsId(value) : '';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, '');
    if (!digitsOnly) {
      onChange(0);
      return;
    }
    const numeric = Math.min(100_000_000, Number.parseInt(digitsOnly, 10) || 0);
    onChange(numeric);
  };

  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute left-3.5 text-sm font-bold text-slate-500 select-none">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        required={required}
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm font-mono font-semibold tabular-nums text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F766E]/25 focus:border-[#0F766E] ${className}`}
      />
    </div>
  );
}
