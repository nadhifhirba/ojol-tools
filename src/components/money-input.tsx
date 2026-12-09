'use client';

import { formatNumber, parseDigits } from '@/lib/format';

type Props = {
  value: number;
  onChange: (value: number) => void;
  id?: string;
  label?: string;
  unit?: string;
  invalid?: boolean;
  describedBy?: string;
};

export function MoneyInput({ value, onChange, id, unit = 'Rp', invalid, describedBy }: Props) {
  return (
    <span className="field__control">
      <span className="field__unit">{unit}</span>
      <input
        id={id}
        className="input input--num"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value === 0 ? '' : formatNumber(value)}
        placeholder="0"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(parseDigits(event.target.value))}
      />
    </span>
  );
}
