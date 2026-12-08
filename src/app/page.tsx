'use client';

import Link from 'next/link';
import { useOjolStore } from '@/lib/store';
import { formatDay, formatPeriod, formatRupiah, isoWeekNumber, todayKey } from '@/lib/format';

export default function HomePage() {
  const entries = useOjolStore((state) => state.earningsEntries);

  const gross = entries.reduce((sum, entry) => sum + entry.earnings, 0);
  const tips = entries.reduce((sum, entry) => sum + entry.tips, 0);
  const spend = entries.reduce((sum, entry) => sum + entry.expenses, 0);
  const tripCount = entries.reduce((sum, entry) => sum + entry.trips, 0);
  const kept = gross + tips - spend;
  const perTrip = tripCount > 0 ? gross / tripCount : 0;

  const latest = entries[0];
  const earliest = entries[entries.length - 1];
  const week = latest ? isoWeekNumber(latest.date) : 0;
  const period = latest && earliest ? formatPeriod(earliest.date, latest.date) : 'belum ada catatan';

  const today = todayKey();
  const todayEntries = entries.filter((entry) => entry.date === today);
  const todayGross = todayEntries.reduce((sum, entry) => sum + entry.earnings, 0);
  const todayTrips = todayEntries.reduce((sum, entry) => sum + entry.trips, 0);

  const recent = entries.slice(0, 5);

  return (
    <div className="shell page">
      <div className="split">
        <section className="sheet rise" aria-labelledby="slip-title">
          <div className="sheet__head">
            <h1 id="slip-title" className="sheet__title">
              Setoran
            </h1>
            <p className="sheet__week">
              {week > 0 ? `Minggu ${week}, ${period}` : period}
            </p>
          </div>

          <dl className="ledger">
            <div className="ledger__row">
              <dt>Trip tercatat</dt>
              <dd>{tripCount}</dd>
            </div>
            <div className="ledger__row">
              <dt>Rata per trip</dt>
              <dd>{formatRupiah(perTrip)}</dd>
            </div>
            <div className="ledger__row">
              <dt>Hari ini</dt>
              <dd>
                {formatRupiah(todayGross)}
                {todayTrips === 0 ? <span className="ledger__note"> belum ada trip</span> : null}
              </dd>
            </div>
          </dl>

          <div className="total">
            <p className="total__label">Jumlah setoran</p>
            <p className="amount">{formatRupiah(gross)}</p>
            <p className="stamp">Lunas</p>
          </div>

          <div className="signature">
            <span className="signature__line" aria-hidden="true" />
            <span className="signature__cap">Tanda tangan penerima</span>
          </div>

          <hr className="tear" />
          <p className="counterfoil">
            <span>Salinan arsip</span>
            <strong>{formatRupiah(gross)}</strong>
          </p>
        </section>

        <aside className="split__side" aria-labelledby="tally-title">
          <h2 id="tally-title" className="block__title">
            Rekap uang
          </h2>
          <div className="tally__rows">
            <div className="tally__row">
              <span>Pendapatan</span>
              <strong>{formatRupiah(gross)}</strong>
            </div>
            <div className="tally__row">
              <span>Tip penumpang</span>
              <strong>{formatRupiah(tips)}</strong>
            </div>
            <div className="tally__row">
              <span>Bensin dan sewa</span>
              <strong>{formatRupiah(spend)}</strong>
            </div>
            <div className="tally__row tally__row--last">
              <span>Sisa bersih</span>
              <strong>{formatRupiah(kept)}</strong>
            </div>
          </div>
          <p className="tally__note">
            Biaya diambil dari catatan per shift. Kalau bensin belum dicatat, angkanya masih terlalu
            ringan.
          </p>
          <Link className="btn" href="/calculator">
            Hitung profit shift
          </Link>
        </aside>
      </div>

      <section className="sheet sheet--stacked" aria-labelledby="trips-title">
        <h2 id="trips-title" className="block__title">
          Trip terbaru
        </h2>
        <p className="block__lede">
          {recent.length > 0
            ? `${recent.length} shift terakhir, lengkap dengan jarak dan uang masuk.`
            : 'Belum ada shift yang tercatat.'}
        </p>

        {recent.length > 0 ? (
          <table className="table table--trips">
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col">Rute</th>
                <th scope="col" className="num">
                  Masuk
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.map((entry) => (
                <tr key={entry.date}>
                  <th scope="row">{formatDay(entry.date)}</th>
                  <td>
                    {entry.from} <span aria-hidden="true">→</span>
                    <span className="sr">ke</span> {entry.to}
                    <span className="sub">
                      {entry.distance.toLocaleString('id-ID')} km, {entry.trips} trip
                    </span>
                  </td>
                  <td className="num">{formatRupiah(entry.earnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">Tambahkan shift pertama lewat kalkulator, lalu angkanya muncul di sini.</p>
        )}
      </section>
    </div>
  );
}
