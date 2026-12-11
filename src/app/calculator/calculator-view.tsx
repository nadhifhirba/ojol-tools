'use client';

import { useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { SlipHead } from '@/components/slip-head';
import { formatNumber, tie } from '@/lib/format';

type Inputs = { trips: number; avg: number; fuel: number; rental: number };

const START: Inputs = { trips: 12, avg: 21000, fuel: 38000, rental: 0 };
const MAX = { trips: 60, avg: 400000, fuel: 500000, rental: 1000000 };

function compute({ trips, avg, fuel, rental }: Inputs) {
  const gross = trips * avg;
  const net = gross - fuel - rental;
  return { gross, fuel, rental, net, perTrip: trips > 0 ? Math.round(net / trips) : 0 };
}

export function CalculatorView() {
  const [inputs, setInputs] = useState<Inputs>(START);

  const problem =
    [
      inputs.trips < 1 && 'Isi jumlah perjalanan, minimal 1.',
      inputs.trips > MAX.trips && `Jumlah perjalanan terlalu besar, maksimal ${MAX.trips} per hari.`,
      inputs.avg < 1 && 'Isi rata-rata per perjalanan.',
      inputs.avg > MAX.avg && 'Rata-rata per perjalanan terlalu besar.',
      inputs.fuel < 0 && 'Bensin tidak boleh minus.',
      inputs.fuel > MAX.fuel && 'Bensin terlalu besar untuk satu hari.',
      inputs.rental < 0 && 'Sewa tidak boleh minus.',
      inputs.rental > MAX.rental && 'Sewa terlalu besar untuk satu hari.',
    ].find(Boolean) || '';
  const result = problem ? null : compute(inputs);
  const negative = result ? result.net < 0 : false;
  const rentalOver = Boolean(result) && inputs.rental > (result?.gross ?? 0);

  const update = (patch: Partial<Inputs>) => setInputs((current) => ({ ...current, ...patch }));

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
        ) : null}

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
      </section>
    </>
  );
}
