'use client';

import Link from 'next/link';
import { isoWeekNumber } from '@/lib/format';
import { TODAY, useOjolStore } from '@/lib/store';

type Field = { label: string; value: string };

type Props = {
  title?: string;
  fields?: Field[];
  note?: string;
};

function useSlipNumber() {
  const latest = useOjolStore((state) => state.earningsEntries[0]?.date);
  return `ST-${isoWeekNumber(latest ?? TODAY)}-26`;
}

export function SlipHead({ title, fields = [], note }: Props) {
  const serial = useSlipNumber();
  const all = [...fields, { label: 'No. slip', value: serial }];

  return (
    <header className="head">
      <div className="head__brand">
        <Link href="/" className="wordmark" aria-label="Setoran, kembali ke slip">
          Set<span className="wordmark__o">o</span>ran
        </Link>
        {title ? <h1 className="head__title">{title}</h1> : null}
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
