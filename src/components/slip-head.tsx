'use client';

import Link from 'next/link';
import { isoWeekNumber, todayKey } from '@/lib/format';
import { useOjolStore } from '@/lib/store';

type Field = { label: string; value: string };

type Props = {
  title: string;
  fields?: Field[];
  mark?: string;
};

function useSlipNumber() {
  const latest = useOjolStore((state) => state.earningsEntries[0]?.date);
  return `ST-${isoWeekNumber(latest ?? todayKey())}-26`;
}

export function SlipHead({ title, fields = [], mark }: Props) {
  const serial = useSlipNumber();
  const all = [...fields, { label: 'No. slip', value: serial }];

  return (
    <header className="head">
      <div className="head__brand">
        <Link href="/" className="wordmark" aria-label="Setoran, kembali ke slip">
          Set<span className="wordmark__o">o</span>ran
        </Link>
        <h1 className="head__title">{title}</h1>
      </div>
      <dl className="head__fields">
        {all.map((field) => (
          <div key={field.label} className="head__field">
            <dt>{field.label}</dt>
            <dd>{field.value}</dd>
          </div>
        ))}
        {mark ? (
          <div className="head__field head__field--mark">
            <dt className="sr">Status</dt>
            <dd className="tag">{mark}</dd>
          </div>
        ) : null}
      </dl>
    </header>
  );
}

export function SlipFoot({ label, value }: { label: string; value: string }) {
  const serial = useSlipNumber();
  return (
    <footer className="foot">
      <p className="foot__sum">
        <span>{label}</span>
        <strong>{value}</strong>
      </p>
      <p className="foot__no">{serial}</p>
    </footer>
  );
}
