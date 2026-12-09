import Link from 'next/link';

type Field = { label: string; value: string };

type Props = {
  title: string;
  fields: Field[];
};

export function SlipHead({ title, fields }: Props) {
  return (
    <header className="head">
      <div className="head__brand">
        <Link href="/" className="wordmark" aria-label="Setoran, kembali ke slip">
          Set<span className="wordmark__o">o</span>ran
        </Link>
        <h1 className="head__title">{title}</h1>
      </div>
      <dl className="head__fields">
        {fields.map((field) => (
          <div key={field.label} className="head__field">
            <dt>{field.label}</dt>
            <dd>{field.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
