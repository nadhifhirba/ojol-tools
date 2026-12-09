'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { SlipHead } from '@/components/slip-head';
import { formatDay, formatNumber, formatPeriod, isoWeekNumber, todayKey, weekBounds } from '@/lib/format';
import { useOjolStore, type EarningsEntry } from '@/lib/store';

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

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function addDays(iso: string, count: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

function dayName(iso: string) {
  return DAY_NAMES[new Date(`${iso}T00:00:00Z`).getUTCDay()];
}

function fromEntry(entry: EarningsEntry): Draft {
  return {
    date: entry.date,
    from: entry.from,
    to: entry.to,
    trips: entry.trips,
    distance: entry.distance ? String(entry.distance).replace('.', ',') : '',
    earnings: entry.earnings,
    tips: entry.tips,
    expenses: entry.expenses,
  };
}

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
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const lastDay = week[0]?.date ?? anchor;
  const bookRows = days.filter((day) => day <= lastDay).map((day) => ({ day, entry: week.find((entry) => entry.date === day) }));

  const gross = week.reduce((sum, entry) => sum + entry.earnings, 0);
  const tips = week.reduce((sum, entry) => sum + entry.tips, 0);
  const spend = week.reduce((sum, entry) => sum + entry.expenses, 0);
  const tripCount = week.reduce((sum, entry) => sum + entry.trips, 0);
  const distance = week.reduce((sum, entry) => sum + entry.distance, 0);
  const kept = gross + tips - spend;
  const perTrip = tripCount > 0 ? Math.round(kept / tripCount) : 0;
  const stamped = settled && week.length > 0;

  const [draft, setDraft] = useState<Draft>(() => (entries[0] ? fromEntry(entries[0]) : blank(anchor)));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState('');

  const replacing = week.some((entry) => entry.date === draft.date);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved('');
  };

  function pickDay(date: string) {
    const existing = entries.find((entry) => entry.date === date);
    setDraft(existing ? fromEntry(existing) : blank(date));
    setErrors({});
    setSaved('');
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (draft.trips < 1) next.trips = 'Isi minimal 1 perjalanan.';
    if (!draft.from.trim() || !draft.to.trim()) next.route = 'Isi titik jemput dan tujuan utama.';
    if (draft.earnings < 1) next.earnings = 'Isi pendapatan hari ini.';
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
    setSaved(`Baris ${formatDay(draft.date)} sudah masuk slip. Minta stempel lagi setelah semua hari tercatat.`);
    const following = days.find((day) => day !== draft.date && !week.some((entry) => entry.date === day));
    setDraft(following ? blank(following) : { ...draft });
  }

  const period = week.length > 0 ? formatPeriod(start, end) : 'belum ada catatan';

  return (
    <>
      <SlipHead
        title="Slip setoran mingguan"
        fields={[
          { label: 'Penyetor', value: 'Driver motor, Jaksel' },
          { label: `Minggu ${weekNo}`, value: period },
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
          {stamped ? null : (
            <button type="button" className="stub" onClick={settleWeek} disabled={week.length === 0}>
              <span className="stub__text">Setor dan stempel lunas</span>
              <span className="stub__end" aria-hidden="true">
                {week.length} hari
              </span>
            </button>
          )}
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
              <dt>Jumlah</dt>
              <dd>{formatNumber(kept)}</dd>
            </div>
          </dl>

          <div className="paraf">
            <p className="paraf__label">Paraf koperasi</p>
            {stamped ? (
              <p className="stamp" role="img" aria-label={`Lunas, distempel ${formatDay(anchor)}`}>
                <span className="stamp__word">Lunas</span>
                <span className="stamp__date">{stampDate(anchor)}</span>
              </p>
            ) : (
              <p className="tag">Belum disetor</p>
            )}
          </div>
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
                    Pendapatan + tip
                  </th>
                  <th scope="col" className="num">
                    Biaya
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookRows.map(({ day, entry }) =>
                  entry ? (
                    <tr key={day}>
                      <th scope="row" className="book__date">
                        {formatDay(entry.date)}
                      </th>
                      <td className="book__route">
                        <span className="nowrap">{entry.from}</span> <span aria-hidden="true">&rarr;</span>
                        <span className="sr"> ke </span> <span className="nowrap">{entry.to}</span>
                        <span className="book__sub">{formatNumber(entry.distance)} km hari itu</span>
                      </td>
                      <td className="num" data-label="Perjalanan">
                        {entry.trips}
                      </td>
                      <td className="num" data-label="Pendapatan + tip">
                        {formatNumber(entry.earnings + entry.tips)}
                      </td>
                      <td className="num" data-label="Biaya">
                        {formatNumber(entry.expenses)}
                      </td>
                    </tr>
                  ) : (
                    <tr key={day} className="book__off">
                      <th scope="row" className="book__date">
                        {formatDay(day)}
                      </th>
                      <td colSpan={4}>Libur, tidak narik</td>
                    </tr>
                  ),
                )}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>
                    Jumlah {week.length} hari narik
                  </th>
                  <td className="num" data-label="Perjalanan">
                    {tripCount}
                  </td>
                  <td className="num" data-label="Pendapatan + tip">
                    {formatNumber(gross + tips)}
                  </td>
                  <td className="num" data-label="Biaya">
                    {formatNumber(spend)}
                  </td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <p className="empty">
              <span className="tag">Kosong</span>
              Slip minggu ini masih kosong. Catat hari narik pertama di kolom isian, angkanya langsung masuk ke sini.
            </p>
          )}
          <Link className="link-btn" href="/calculator">
            Hitung dulu sebelum narik
          </Link>
        </div>

        <form className="entry" onSubmit={submit} noValidate aria-labelledby="form-title">
          <h2 id="form-title" className="section-title">
            Catat narik
          </h2>

          <fieldset className="days">
            <legend className="label">Hari narik</legend>
            <div className="days__row">
              {days.map((day) => (
                <label key={day} className="day">
                  <input
                    type="radio"
                    name="hari"
                    className="day__input"
                    checked={draft.date === day}
                    onChange={() => pickDay(day)}
                  />
                  <span className="day__face">
                    <span className="day__name">{dayName(day) === 'Minggu' ? 'Ming' : dayName(day).slice(0, 3)}</span>
                    <span className="day__no">{Number(day.slice(8))}</span>
                    <span className={week.some((entry) => entry.date === day) ? 'day__mark day__mark--on' : 'day__mark'} aria-hidden="true" />
                  </span>
                </label>
              ))}
            </div>
            <p className="field__hint">
              {dayName(draft.date)}, {formatDay(draft.date)}
              {replacing ? ', sudah ada barisnya' : ', belum ada barisnya'}
            </p>
          </fieldset>

          <div className="pair">
            <label className="field" htmlFor="shift-from">
              <span className="label">Dari</span>
              <input
                id="shift-from"
                className="input"
                value={draft.from}
                placeholder="Pasar Minggu"
                aria-invalid={errors.route ? true : undefined}
                onChange={(event) => set('from', event.target.value)}
              />
            </label>
            <label className="field" htmlFor="shift-to">
              <span className="label">Ke</span>
              <input
                id="shift-to"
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
            <label className="field" htmlFor="shift-trips">
              <span className="label">Perjalanan</span>
              <input
                id="shift-trips"
                className="input input--num"
                inputMode="numeric"
                value={draft.trips === 0 ? '' : String(draft.trips)}
                placeholder="0"
                aria-invalid={errors.trips ? true : undefined}
                onChange={(event) => set('trips', Number(event.target.value.replace(/[^0-9]/g, '')) || 0)}
              />
            </label>
            <label className="field" htmlFor="shift-km">
              <span className="label">Jarak total, km</span>
              <input
                id="shift-km"
                className="input input--num"
                inputMode="decimal"
                value={draft.distance}
                placeholder="0"
                onChange={(event) => set('distance', event.target.value.replace(/[^0-9.,]/g, ''))}
              />
            </label>
          </div>
          {errors.trips ? <p className="error">{errors.trips}</p> : null}

          <label className="field" htmlFor="shift-earn">
            <span className="label">Pendapatan</span>
            <MoneyInput
              id="shift-earn"
              value={draft.earnings}
              onChange={(value) => set('earnings', value)}
              invalid={Boolean(errors.earnings)}
            />
            {errors.earnings ? <span className="error">{errors.earnings}</span> : null}
          </label>
          <div className="pair">
            <label className="field" htmlFor="shift-tips">
              <span className="label">Tip</span>
              <MoneyInput id="shift-tips" value={draft.tips} onChange={(value) => set('tips', value)} />
            </label>
            <label className="field" htmlFor="shift-spend">
              <span className="label">Bensin dan sewa</span>
              <MoneyInput id="shift-spend" value={draft.expenses} onChange={(value) => set('expenses', value)} />
            </label>
          </div>

          {replacing ? (
            <p className="warn">
              {stamped
                ? `Baris ${formatDay(draft.date)} sudah ada dan minggu ini sudah distempel. Kalau diganti, stempel lunas dilepas dan perlu disetor lagi.`
                : `Baris ${formatDay(draft.date)} sudah ada. Isian di atas sudah diisi dari baris itu, mengirim akan menggantinya.`}
            </p>
          ) : null}
          <button className="press" type="submit">
            {replacing ? `Ganti baris ${formatDay(draft.date)}` : 'Masukkan ke slip'}
          </button>
          <p className={saved ? 'status status--ok' : 'status'} role="status">
            {saved}
          </p>
        </form>
      </section>
    </>
  );
}
