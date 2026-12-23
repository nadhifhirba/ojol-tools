'use client';

import Link from 'next/link';
import { Mark, Wordmark } from '@/components/logo';
import { isoWeekNumber } from '@/lib/format';
import { useToday } from '@/lib/today';

type Field = { label: string; value: string };

type Props = {
  title?: string;
  fields?: Field[];
  note?: string;
  week?: string;
};

function useSlipNumber() {
  const today = useToday();
  return `ST-${isoWeekNumber(today)}-${today.slice(2, 4)}`;
}

export function SlipHead({ title, fields = [], note, week }: Props) {
  const serial = useSlipNumber();
  const all = [...fields, { label: 'No. slip', value: serial }, { label: 'Lembar', value: 'Tembusan penyetor' }];

  return (
    <header className="head">
      <div className="head__brand">
        <Link href="/" className="wordmark" aria-label="Setoran, kembali ke slip">
          <Mark className="wordmark__mark" bare />
          <Wordmark className="wordmark__word" />
        </Link>
        {title ? <h1 className="head__title">{title}</h1> : null}
        {week ? <p className="head__week">{week}</p> : null}
      </div>
      <dl className="head__fields">
        {all.map((field) => (
          <div key={field.label} className="head__field">
            <dt>{field.label}</dt>
            <dd>{field.value}</dd>
          </div>
        ))}
        {note ? (
          <div className="head__field">
            <dt>Buku</dt>
            <dd>{note}</dd>
          </div>
        ) : null}
      </dl>
    </header>
  );
}
