'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { SlipHead } from '@/components/slip-head';
import { formatDay, formatNumber, tie, weekBounds } from '@/lib/format';
import { useOjolStore } from '@/lib/store';
import { useToday } from '@/lib/today';

type Inputs = { trips: number; avg: number; tips: number; fuel: number; rental: number };

const START: Inputs = { trips: 12, avg: 21000, tips: 0, fuel: 38000, rental: 0 };
const MAX = { trips: 60, avg: 400000, tips: 1000000, fuel: 500000, rental: 1000000 };
const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function compute({ trips, avg, tips, fuel, rental }: Inputs) {
  const gross = trips * avg;
  const net = gross + tips - fuel - rental;
  return { gross, tips, fuel, rental, net, perTrip: trips > 0 ? Math.round(net / trips) : 0 };
}

function addDays(iso: string, count: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

function weekday(iso: string) {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

export function CalculatorView() {
  const [inputs, setInputs] = useState<Inputs>(START);
  const router = useRouter();
  const today = useToday();
  const entries = useOjolStore((state) => state.earningsEntries);
  const setPrefill = useOjolStore((state) => state.setPrefill);
  const settled = useOjolStore((state) => state.settled);
  const settledWeek = useOjolStore((state) => state.settledWeek);
  const [asking, setAsking] = useState(false);
  const [picked, setPicked] = useState('');
  const day = picked || today;
  const { start } = weekBounds(today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const recorded = entries.find((entry) => entry.date === day);
  const stamped = settled && settledWeek === start && entries.some((entry) => entry.date >= start && entry.date <= days[6]);

  const problem =
    [
      inputs.trips < 1 && 'Isi jumlah perjalanan, minimal 1.',
      inputs.trips > MAX.trips && `Jumlah perjalanan terlalu besar, maksimal ${MAX.trips} per hari.`,
      inputs.avg < 1 && 'Isi rata-rata per perjalanan.',
      inputs.avg > MAX.avg && 'Rata-rata per perjalanan terlalu besar.',
      inputs.tips < 0 && 'Tip tidak boleh minus.',
      inputs.tips > MAX.tips && 'Tip terlalu besar untuk satu hari.',
      inputs.fuel < 0 && 'Bensin tidak boleh minus.',
      inputs.fuel > MAX.fuel && 'Bensin terlalu besar untuk satu hari.',
      inputs.rental < 0 && 'Sewa tidak boleh minus.',
      inputs.rental > MAX.rental && 'Sewa terlalu besar untuk satu hari.',
    ].find(Boolean) || '';
  const result = problem ? null : compute(inputs);
  const negative = result ? result.net < 0 : false;
  const rentalOver = Boolean(result) && inputs.rental > (result?.gross ?? 0);

  const update = (patch: Partial<Inputs>) => setInputs((current) => ({ ...current, ...patch }));

  function askSend() {
    if (!result) return;
    if (stamped) {
      setAsking(true);
      return;
    }
    sendToSlip();
  }

  function sendToSlip() {
    if (!result) return;
    setPrefill({ date: day, trips: inputs.trips, earnings: result.gross, tips: inputs.tips, expenses: inputs.fuel + inputs.rental });
    router.push('/#catat');
  }

  return (
    <>
      <SlipHead title="Hitung sisa bawa pulang" />

      <section className="sheet sheet--top">
        {result ? (
          <p className={negative ? 'strip strip--minus' : 'strip'} aria-hidden="true">
            <span>Sisa bawa pulang</span>
            <strong>
              Rp&nbsp;{negative ? '\u2212' : ''}
              {formatNumber(Math.abs(result.net))}
            </strong>
          </p>
        ) : (
          <p className="strip strip--wait" aria-hidden="true">
            <span>Sisa bawa pulang</span>
            <span className="strip__why">{problem}</span>
          </p>
        )}

        <form className="calc" onSubmit={(event) => event.preventDefault()} noValidate aria-labelledby="calc-title">
          <h2 id="calc-title" className="section-title">
            Isian narik hari ini
          </h2>
          <div className="field">
            <label className="label" htmlFor="calc-trips">
              Jumlah perjalanan
            </label>
            <MoneyInput
              id="calc-trips"
              unit="kali"
              unitAfter
              value={inputs.trips}
              max={MAX.trips}
              maxMessage={`Terlalu banyak: maksimal ${MAX.trips} per hari.`}
              required="Isi jumlah perjalanan, minimal 1."
              touchedError
              onChange={(value) => update({ trips: value })}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="calc-avg">
              Rata-rata per perjalanan
            </label>
            <MoneyInput
              id="calc-avg"
              value={inputs.avg}
              max={MAX.avg}
              maxMessage="Terlalu besar untuk satu perjalanan."
              required="Isi rata-rata per perjalanan."
              touchedError
              onChange={(value) => update({ avg: value })}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="calc-fuel">
              Bensin
            </label>
            <MoneyInput
              id="calc-fuel"
              value={inputs.fuel}
              max={MAX.fuel}
              maxMessage="Terlalu besar untuk satu hari."
              zeroFilled
              onChange={(value) => update({ fuel: value })}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="calc-rental">
              Sewa motor ke pemilik
            </label>
            <MoneyInput
              id="calc-rental"
              value={inputs.rental}
              max={MAX.rental}
              maxMessage="Terlalu besar untuk satu hari."
              zeroFilled
              onChange={(value) => update({ rental: value })}
            />
            {rentalOver ? <span className="error">Sewa lebih besar dari pendapatan kotor, sisa jadi minus.</span> : null}
          </div>
          {problem ? (
            <p className="status">Hitungan menunggu isian yang ditandai merah.</p>
          ) : (
            <p className="status">{tie('Angka awal: narik motor sore di Jakarta Selatan. Ganti sesuai ongkos di daerahmu.')}</p>
          )}
        </form>

        <div className="figure figure--calc" aria-live="polite">
          <p className="label label--hero">Sisa bawa pulang</p>
          {result ? (
            <>
              <p className={negative ? 'figure__amount figure__amount--minus' : 'figure__amount'}>
                <span className="figure__unit">Rp</span>
                <span className="figure__digits">
                  {negative ? '\u2212' : ''}
                  {formatNumber(Math.abs(result.net))}
                </span>
              </p>
              <dl className="ledger ledger--wide">
                <div className="ledger__row">
                  <dt>Pendapatan kotor</dt>
                  <dd>{formatNumber(result.gross)}</dd>
                </div>
                <div className="ledger__row">
                  <dt>Tip</dt>
                  <dd>{formatNumber(result.tips)}</dd>
                </div>
                <div className="ledger__row">
                  <dt>Bensin</dt>
                  <dd>&minus;{formatNumber(result.fuel)}</dd>
                </div>
                <div className="ledger__row">
                  <dt>Sewa motor</dt>
                  <dd>{result.rental > 0 ? <>&minus;{formatNumber(result.rental)}</> : 0}</dd>
                </div>
                <div className="ledger__row ledger__row--sum">
                  <dt>Sisa bawa pulang</dt>
                  <dd>
                    {negative ? '\u2212' : ''}
                    {formatNumber(Math.abs(result.net))}
                  </dd>
                </div>
              </dl>
              <p className="figure__note">
                {negative
                  ? tie('Bensin dan sewa lebih besar dari pendapatan. Tambah perjalanan, cari jam ramai, atau tawar sewa dulu.')
                  : `${tie(`Rp ${formatNumber(result.perTrip)} bersih per perjalanan.`)}${
                      result.perTrip < 15000
                        ? ' ' + tie('Tipis: ambil order yang cepat muter dan kurangi jarak kosong antar jemput.')
                        : ''
                    }`}
              </p>
            </>
          ) : (
            <p className="empty">{tie('Belum bisa dihitung. Perbaiki isian yang bertanda merah, hasilnya muncul di sini.')}</p>
          )}
        </div>

        <div className="calc-save" aria-labelledby="save-title">
          <h2 id="save-title" className="section-title">
            Simpan ke slip
          </h2>
          <div className="field">
            <label className="label" htmlFor="calc-tips">
              Tip dari penumpang
            </label>
            <MoneyInput
              id="calc-tips"
              value={inputs.tips}
              max={MAX.tips}
              maxMessage="Terlalu besar untuk satu hari."
              zeroFilled
              onChange={(value) => update({ tips: value })}
            />
          </div>
          <fieldset className="days">
            <legend className="label">Masuk ke hari</legend>
            <div className="days__row">
              {days.map((item) => {
                const future = item > today;
                return (
                  <label key={item} className={future ? 'day day--future' : 'day'}>
                    <input type="radio" name="hari-hitung" className="day__input" checked={day === item} disabled={future} onChange={() => setPicked(item)} />
                    <span className="day__face">
                      <span className="day__name">{DAY_SHORT[weekday(item)]}</span>
                      <span className="day__no">{Number(item.slice(8))}</span>
                      <span className={entries.some((entry) => entry.date === item) ? 'day__mark day__mark--on' : 'day__mark'} aria-hidden="true" />
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="field__hint">
              {DAY_NAMES[weekday(day)]}, {formatDay(day)}
              {recorded ? ', sudah ada catatannya. Angka lama diganti setelah kamu konfirmasi di slip.' : ', belum ada catatannya.'}
            </p>
          </fieldset>
          {asking && result ? (
            <div className="confirm" role="alertdialog" aria-labelledby="calc-stamp-ask">
              <p className="confirm__text" id="calc-stamp-ask">
                {tie('Pekan ini sudah distempel lunas. Menyimpan angka ini ke slip melepas stempel, lalu pekan ini perlu disetor lagi.')}
              </p>
              <div className="confirm__row">
                <button type="button" className="press press--danger" onClick={sendToSlip}>
                  Ya, simpan
                </button>
                <button type="button" className="press press--quiet" onClick={() => setAsking(false)}>
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="press" disabled={!result} onClick={askSend} aria-describedby="save-why">
              Simpan ke slip
            </button>
          )}
          <p className="status" id="save-why">
            {result
              ? tie(`Perjalanan, pendapatan Rp ${formatNumber(result.gross)}, tip, bensin dan sewa masuk ke isian slip. Rute dan jarak dilengkapi di sana.`)
              : 'Belum bisa disimpan. Perbaiki isian yang ditandai merah.'}
          </p>
        </div>
      </section>
    </>
  );
}
