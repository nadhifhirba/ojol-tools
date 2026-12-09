'use client';

import Link from 'next/link';
import { FormEvent, useId, useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { formatDay, formatNumber, formatPeriod, formatRupiah, isoWeekNumber, todayKey, weekBounds } from '@/lib/format';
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

export default function HomePage() {
  const entries = useOjolStore((state) => state.earningsEntries);
  const settled = useOjolStore((state) => state.settled);
  const settleWeek = useOjolStore((state) => state.settleWeek);
  const addEarningEntry = useOjolStore((state) => state.addEarningEntry);

  const anchor = entries[0]?.date ?? todayKey();
  const { start, end } = weekBounds(anchor);
  const week = entries.filter((entry) => entry.date >= start && entry.date <= end);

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
    setSaved(`Shift ${formatDay(draft.date)} masuk ke slip. Stempel dibuka lagi.`);
    setDraft(blank(draft.date));
  }

  const period = week.length > 0 ? formatPeriod(start, end) : 'belum ada shift minggu ini';

  return (
    <div className="shell page">
      <section className="slip" aria-labelledby="slip-title">
        <header className="slip__head">
          <div>
            <h1 id="slip-title" className="page-title">
              Slip setoran
            </h1>
            <p className="slip__week">
              Minggu {isoWeekNumber(anchor)}, <span className="nowrap">{period}</span>
            </p>
          </div>
          <p className="slip__no">
            <span>No. slip</span>
            <strong>ST-{isoWeekNumber(anchor)}-26</strong>
          </p>
        </header>

        <div className="slip__summary">
          <div className="box box--hero">
            <p className="box__label">Sisa bawa pulang</p>
            <p className="amount">{formatRupiah(kept)}</p>
            <p className="box__note">
              {tripCount} perjalanan, {formatNumber(Math.round(distance))} km, bersih {formatRupiah(perTrip)} per perjalanan
            </p>
          </div>
          <div className="box box--stamp">
            <p className={settled ? 'stamp' : 'stamp stamp--open'}>{settled ? 'Lunas' : 'Belum lunas'}</p>
            <button type="button" className="btn" onClick={settleWeek} disabled={settled || week.length === 0}>
              {settled ? 'Sudah distempel' : 'Stempel lunas'}
            </button>
          </div>
          <dl className="box box--tally">
            <div>
              <dt>Pendapatan</dt>
              <dd>{formatRupiah(gross)}</dd>
            </div>
            <div>
              <dt>Tip penumpang</dt>
              <dd>{formatRupiah(tips)}</dd>
            </div>
            <div>
              <dt>Bensin dan sewa</dt>
              <dd>− {formatRupiah(spend)}</dd>
            </div>
          </dl>
        </div>

        <div className="slip__body">
          <section className="slip__table" aria-labelledby="trips-title">
            <h2 id="trips-title" className="block__title">
              Perjalanan minggu ini
            </h2>
            {week.length > 0 ? (
              <table className="table table--trips">
                <thead>
                  <tr>
                    <th scope="col">Tanggal</th>
                    <th scope="col">Rute</th>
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
                      <th scope="row">{formatDay(entry.date)}</th>
                      <td className="route">
                        <span className="nowrap">
                          {entry.from} <span aria-hidden="true">→</span>
                          <span className="sr"> ke </span> {entry.to}
                        </span>
                        <span className="sub">{formatNumber(entry.distance)} km</span>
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
                      Jumlah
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
              <p className="empty">Slip masih kosong. Catat shift pertamamu di kolom sebelah, angkanya langsung masuk ke sini.</p>
            )}
            <p className="slip__foot">
              Mau tahu sisanya sebelum berangkat? <Link href="/calculator">Hitung sisa bawa pulang</Link>
            </p>
          </section>

          <form className="slip__form" onSubmit={submit} noValidate aria-labelledby="form-title">
            <h2 id="form-title" className="block__title">
              Catat shift
            </h2>

            <label className="field" htmlFor={`${uid}-date`}>
              <span className="field__label">Tanggal</span>
              <input
                id={`${uid}-date`}
                className="input"
                type="date"
                value={draft.date}
                aria-invalid={errors.date ? true : undefined}
                onChange={(event) => set('date', event.target.value)}
              />
              {errors.date ? <span className="field__error">{errors.date}</span> : null}
            </label>

            <div className="form__row">
              <label className="field" htmlFor={`${uid}-from`}>
                <span className="field__label">Dari</span>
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
                <span className="field__label">Ke</span>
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
            {errors.route ? <p className="field__error">{errors.route}</p> : null}

            <div className="form__row">
              <label className="field" htmlFor={`${uid}-trips`}>
                <span className="field__label">Perjalanan</span>
                <input
                  id={`${uid}-trips`}
                  className="input input--plain-num"
                  inputMode="numeric"
                  value={draft.trips === 0 ? '' : String(draft.trips)}
                  placeholder="0"
                  aria-invalid={errors.trips ? true : undefined}
                  onChange={(event) => set('trips', Number(event.target.value.replace(/[^0-9]/g, '')) || 0)}
                />
              </label>
              <label className="field" htmlFor={`${uid}-km`}>
                <span className="field__label">Jarak (km)</span>
                <input
                  id={`${uid}-km`}
                  className="input input--plain-num"
                  inputMode="decimal"
                  value={draft.distance}
                  placeholder="0"
                  onChange={(event) => set('distance', event.target.value.replace(/[^0-9.,]/g, ''))}
                />
              </label>
            </div>
            {errors.trips ? <p className="field__error">{errors.trips}</p> : null}

            <label className="field" htmlFor={`${uid}-earn`}>
              <span className="field__label">Pendapatan</span>
              <MoneyInput
                id={`${uid}-earn`}
                value={draft.earnings}
                onChange={(value) => set('earnings', value)}
                invalid={Boolean(errors.earnings)}
              />
              {errors.earnings ? <span className="field__error">{errors.earnings}</span> : null}
            </label>
            <div className="form__row">
              <label className="field" htmlFor={`${uid}-tips`}>
                <span className="field__label">Tip</span>
                <MoneyInput id={`${uid}-tips`} value={draft.tips} onChange={(value) => set('tips', value)} />
              </label>
              <label className="field" htmlFor={`${uid}-spend`}>
                <span className="field__label">Bensin dan sewa</span>
                <MoneyInput id={`${uid}-spend`} value={draft.expenses} onChange={(value) => set('expenses', value)} />
              </label>
            </div>

            <button className="btn btn--wide" type="submit">
              {replacing ? `Ganti baris ${formatDay(draft.date)}` : 'Masukkan ke slip'}
            </button>
            <p className={saved ? 'form__status form__status--ok' : 'form__status'} role="status">
              {saved || (replacing ? 'Tanggal ini sudah ada di slip dan akan diganti.' : '')}
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
