'use client';

import { useState } from 'react';
import { formatNumber } from '@/lib/format';

type Props = {
  value: number;
  onChange: (value: number) => void;
  id: string;
  unit?: string;
  unitAfter?: boolean;
  max?: number;
  maxMessage?: string;
  min?: number;
  minMessage?: string;
  required?: string;
  zeroFilled?: boolean;
  touchedError?: boolean;
  stepper?: string;
};

export function MoneyInput({
  value,
  onChange,
  id,
  unit = 'Rp',
  unitAfter = false,
  max,
  maxMessage,
  min,
  minMessage,
  required,
  zeroFilled = false,
  touchedError = false,
  stepper,
}: Props) {
  const [typed, setTyped] = useState('');
  const [touched, setTouched] = useState(false);
  const [word, setWord] = useState('');
  const negative = value < 0;

  const example = unit === 'Rp' ? '150000' : '12';
  let message = '';
  if (word) message = `Isi angka saja, contoh ${example}.`;
  else if (negative) message = 'Tidak boleh minus. Isi angka saja.';
  else if (max !== undefined && value > max) message = maxMessage ?? 'Angkanya terlalu besar.';
  else if (min !== undefined && value > 0 && value < min) message = minMessage ?? 'Angkanya terlalu kecil.';
  else if (required && value < 1 && (touched || touchedError)) message = required;

  const typedDigits = typed.replace(/[^0-9]/g, '');
  const shown = word
    ? word
    : negative
    ? `-${typedDigits ? formatNumber(Number(typedDigits)) : ''}`
    : value === 0
      ? zeroFilled
        ? '0'
        : ''
      : formatNumber(value);
  const unitNode = <span className={unitAfter ? 'field__unit field__unit--after' : 'field__unit'}>{unit}</span>;
  const errorId = `${id}-error`;

  return (
    <>
      <span className={stepper ? 'field__control field__control--step' : 'field__control'}>
        {stepper ? (
          <button
            type="button"
            className="step"
            aria-label={`Kurangi ${stepper}`}
            disabled={value <= 0}
            onClick={() => {
              setWord('');
              onChange(Math.max(0, value - 1));
            }}
          >
            <span aria-hidden="true">−</span>
          </button>
        ) : null}
        {unitAfter ? null : unitNode}
        <input
          id={id}
          className="input input--num"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={shown}
          placeholder="0"
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? errorId : undefined}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={() => setTouched(true)}
          onChange={(event) => {
            const raw = event.target.value;
            const digits = raw.replace(/[^0-9]/g, '');
            if (/[^0-9.,\s\-\u2212]/.test(raw) && !digits) {
              setWord(raw);
              onChange(0);
              return;
            }
            setWord('');
            if (/[-\u2212]/.test(raw)) {
              setTyped(raw);
              onChange(-(Number(digits) || 1));
              return;
            }
            onChange(digits ? Number(digits) : 0);
          }}
        />
        {unitAfter ? unitNode : null}
        {stepper ? (
          <button
            type="button"
            className="step"
            aria-label={`Tambah ${stepper}`}
            disabled={max !== undefined && value >= max}
            onClick={() => {
              setWord('');
              onChange(Math.max(0, value) + 1);
            }}
          >
            <span aria-hidden="true">+</span>
          </button>
        ) : null}
      </span>
      {message ? (
        <span className="error" id={errorId}>
          {message}
        </span>
      ) : null}
    </>
  );
}
