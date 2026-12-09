'use client';

import Link from 'next/link';
import { FormEvent, useId, useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { SlipHead } from '@/components/slip-head';
import { formatDay, formatNumber, formatPeriod, isoWeekNumber, todayKey, weekBounds } from '@/lib/format';
import { useOjolStore } from '@/lib/store';

type Draft = {
  date: string;
  from: string;
  to: string;
  trips: number;
  distance: string;
  earnings: number;
  tips: number;
  expenses: number;
};

const blank = (date: string): Draft => ({ date, from: '', to: '', trips: 0, distance: '', earnings: 0, tips: 0, expenses: 0 });

function stampDate(iso: string) {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year.slice(2)}`;
}

export default function SlipPage() {
  const entries = useOjolStore((state) => state.earningsEntries);
  const settled = useOjolStore((state) => state.settled);
  const settleWeek = useOjolStore((state) => state.settleWeek);
  const addEarningEntry = useOjolStore((state) => state.addEarningEntry);

  const anchor = entries[0]?.date ?? todayKey();
  const { start, end } = weekBounds(anchor);
  const week = entries.filter((entry) => entry.date >= start && entry.date <= end);
  const weekNo = isoWeekNumber(anchor);

  const gross = week.reduce((sum, entry) => sum + entry.earnings, 0);
  const tips = week.reduce((sum, entry) => sum + entry.tips, 0);
  const spend = week.reduce((sum, entry) => sum + entry.expenses, 0);
  const tripCount = week.reduce((sum, entry) => sum + entry.trips, 0);
  const distance = week.reduce((sum, entry) => sum + entry.distance, 0);
  const kept = gross + tips - spend;
  const perTrip = tripCount > 0 ? Math.round(kept / tripCount) : 0;

  const [draft, setDraft] = useState<Draft>(() => blank(anchor));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState('');
  const uid = useId();

  const replacing = week.some((entry) => entry.date === draft.date);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved('');
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!draft.date) next.date = 'Pilih tanggal shift.';
    if (draft.trips < 1) next.trips = 'Isi minimal 1 perjalanan.';
    if (!draft.from.trim() || !draft.to.trim()) next.route = 'Isi titik jemput dan tujuan utama.';
    if (draft.earnings < 1) next.earnings = 'Isi pendapatan shift ini.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    addEarningEntry({
      date: draft.date,
      trips: draft.trips,
      from: draft.from.trim(),
      to: draft.to.trim(),
      distance: Number(draft.distance.replace(',', '.')) || 0,
      earnings: draft.earnings,
      tips: draft.tips,
      expenses: draft.expenses,
      notes: '',
    });
    setSaved(`Shift ${formatDay(draft.date)} sudah masuk slip. Minta stempel lagi setelah semua shift tercatat.`);
    setDraft(blank(draft.date));
  }

  const period = week.length > 0 ? formatPeriod(start, end) : 'belum ada shift';

  return (
    <>
      <SlipHead
        title="Slip setoran mingguan"
        fields={[
          { label: 'Penyetor', value: 'Andi Saputra, ID\u00a00417' },
          { label: `Minggu ${weekNo}`, value: period },
          { label: 'No. slip', value: `ST-${weekNo}-26` },
        ]}
      />

      <section className="sheet sheet--top" aria-labelledby="sum-label">
        <div className="figure">
          <h2 id="sum-label" className="label">
            Sisa bawa pulang minggu ini
          </h2>
          <p className="figure__amount">
            <span className="figure__unit">Rp</span>
            <span className="figure__digits">{formatNumber(kept)}</span>
          </p>
          <p className="figure__note">
            {tripCount} perjalanan, {formatNumber(Math.round(distance))} km. Bersih Rp {formatNumber(perTrip)} per
            perjalanan.
          </p>
        </div>

        <div className="tally">
          <dl className="ledger">
            <div className="ledger__row">
              <dt>Pendapatan</dt>
              <dd>{formatNumber(gross)}</dd>
            </div>
            <div className="ledger__row">
              <dt>Tip penumpang</dt>
              <dd>{formatNumber(tips)}</dd>
            </div>
            <div className="ledger__row">
              <dt>Bensin dan sewa</dt>
              <dd>&minus;{formatNumber(spend)}</dd>
            </div>
            <div className="ledger__row ledger__row--sum">
              <dt>Bawa pulang</dt>
              <dd>{formatNumber(kept)}</dd>
            </div>
          </dl>

          <div className="paraf">
            <p className="paraf__label">Paraf koperasi</p>
            {settled && week.length > 0 ? (
              <p className="stamp" role="img" aria-label={`Lunas, distempel ${formatDay(anchor)}`}>
                <span className="stamp__word">Lunas</span>
                <span className="stamp__date">{stampDate(anchor)}</span>
              </p>
            ) : (
              <p className="paraf__empty">Belum distempel. Setor dulu, lalu minta stempel.</p>
            )}
          </div>

          <button type="button" className="stub" onClick={settleWeek} disabled={settled || week.length === 0}>
            <span className="stub__text">{settled ? 'Minggu ini sudah lunas' : 'Setor dan stempel lunas'}</span>
            <span className="stub__end" aria-hidden="true">
              Mg {weekNo}
            </span>
          </button>
        </div>
      </section>

      <section className="sheet" aria-labelledby="trips-title">
        <div className="trips">
          <h2 id="trips-title" className="section-title">
            Perjalanan minggu ini
          </h2>
          {week.length > 0 ? (
            <table className="book">
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">Rute utama</th>
                  <th scope="col" className="num">
                    Perjalanan
                  </th>
                  <th scope="col" className="num">
                    Masuk
                  </th>
                  <th scope="col" className="num">
                    Keluar
                  </th>
                </tr>
              </thead>
              <tbody>
                {week.map((entry) => (
                  <tr key={entry.date}>
                    <th scope="row" className="book__date">
                      {formatDay(entry.date)}
                    </th>
                    <td className="book__route">
                      <span className="nowrap">{entry.from}</span> <span aria-hidden="true">&rarr;</span>
                      <span className="sr"> ke </span> <span className="nowrap">{entry.to}</span>
                      <span className="book__sub">{formatNumber(entry.distance)} km</span>
                    </td>
                    <td className="num" data-label="Perjalanan">
                      {entry.trips}
                    </td>
                    <td className="num" data-label="Masuk">
                      {formatNumber(entry.earnings + entry.tips)}
                    </td>
                    <td className="num" data-label="Keluar">
                      {formatNumber(entry.expenses)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>
                    Jumlah {week.length} hari
                  </th>
                  <td className="num" data-label="Perjalanan">
                    {tripCount}
                  </td>
                  <td className="num" data-label="Masuk">
                    {formatNumber(gross + tips)}
                  </td>
                  <td className="num" data-label="Keluar">
                    {formatNumber(spend)}
                  </td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <p className="empty">Slip minggu ini masih kosong. Catat shift pertama di kolom isian, angkanya langsung masuk ke sini.</p>
          )}
          <p className="aside-link">
            Mau tahu sisanya sebelum berangkat? <Link href="/calculator">Buka lembar hitung</Link>
          </p>
        </div>

        <form className="entry" onSubmit={submit} noValidate aria-labelledby="form-title">
          <h2 id="form-title" className="section-title">
            Catat shift
          </h2>

          <label className="field" htmlFor={`${uid}-date`}>
            <span className="label">Tanggal</span>
            <input
              id={`${uid}-date`}
              className="input"
              type="date"
              value={draft.date}
              aria-invalid={errors.date ? true : undefined}
              onChange={(event) => set('date', event.target.value)}
            />
            {errors.date ? <span className="error">{errors.date}</span> : null}
          </label>

          <div className="pair">
            <label className="field" htmlFor={`${uid}-from`}>
              <span className="label">Dari</span>
              <input
                id={`${uid}-from`}
                className="input"
                value={draft.from}
                placeholder="Pasar Minggu"
                aria-invalid={errors.route ? true : undefined}
                onChange={(event) => set('from', event.target.value)}
              />
            </label>
            <label className="field" htmlFor={`${uid}-to`}>
              <span className="label">Ke</span>
              <input
                id={`${uid}-to`}
                className="input"
                value={draft.to}
                placeholder="Cawang"
                aria-invalid={errors.route ? true : undefined}
                onChange={(event) => set('to', event.target.value)}
              />
            </label>
          </div>
          {errors.route ? <p className="error">{errors.route}</p> : null}

          <div className="pair">
            <label className="field" htmlFor={`${uid}-trips`}>
              <span className="label">Perjalanan</span>
              <input
                id={`${uid}-trips`}
                className="input input--num"
                inputMode="numeric"
                value={draft.trips === 0 ? '' : String(draft.trips)}
                placeholder="0"
                aria-invalid={errors.trips ? true : undefined}
                onChange={(event) => set('trips', Number(event.target.value.replace(/[^0-9]/g, '')) || 0)}
              />
            </label>
            <label className="field" htmlFor={`${uid}-km`}>
              <span className="label">Jarak, km</span>
              <input
                id={`${uid}-km`}
                className="input input--num"
                inputMode="decimal"
                value={draft.distance}
                placeholder="0"
                onChange={(event) => set('distance', event.target.value.replace(/[^0-9.,]/g, ''))}
              />
            </label>
          </div>
          {errors.trips ? <p className="error">{errors.trips}</p> : null}

          <label className="field" htmlFor={`${uid}-earn`}>
            <span className="label">Pendapatan</span>
            <MoneyInput
              id={`${uid}-earn`}
              value={draft.earnings}
              onChange={(value) => set('earnings', value)}
              invalid={Boolean(errors.earnings)}
            />
            {errors.earnings ? <span className="error">{errors.earnings}</span> : null}
          </label>
          <div className="pair">
            <label className="field" htmlFor={`${uid}-tips`}>
              <span className="label">Tip</span>
              <MoneyInput id={`${uid}-tips`} value={draft.tips} onChange={(value) => set('tips', value)} />
            </label>
            <label className="field" htmlFor={`${uid}-spend`}>
              <span className="label">Bensin dan sewa</span>
              <MoneyInput id={`${uid}-spend`} value={draft.expenses} onChange={(value) => set('expenses', value)} />
            </label>
          </div>

          <button className="press" type="submit">
            {replacing ? `Ganti baris ${formatDay(draft.date)}` : 'Masukkan ke slip'}
          </button>
          <p className={saved ? 'status status--ok' : 'status'} role="status">
            {saved || (replacing ? 'Tanggal ini sudah ada di slip. Isian baru akan menggantinya.' : '')}
          </p>
        </form>
      </section>
    </>
  );
}
