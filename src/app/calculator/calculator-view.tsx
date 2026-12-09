'use client';

import { useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { SlipFoot, SlipHead } from '@/components/slip-head';
import { formatNumber } from '@/lib/format';

type Inputs = { trips: number; avg: number; fuel: number; rental: number };

const START: Inputs = { trips: 16, avg: 42000, fuel: 65000, rental: 0 };

function compute({ trips, avg, fuel, rental }: Inputs) {
  const gross = trips * avg;
  const net = gross - fuel - rental;
  return { gross, fuel, rental, net, perTrip: trips > 0 ? Math.round(net / trips) : 0 };
}

export function CalculatorView() {
  const [inputs, setInputs] = useState<Inputs>(START);

  const problem =
    inputs.trips < 1
      ? 'Isi jumlah perjalanan minimal 1, kalau kosong tidak ada yang bisa dihitung.'
      : inputs.avg < 1
        ? 'Isi rata-rata pendapatan per perjalanan.'
        : '';
  const result = problem ? null : compute(inputs);
  const negative = result ? result.net < 0 : false;

  const update = (patch: Partial<Inputs>) => setInputs((current) => ({ ...current, ...patch }));

  return (
    <>
      <SlipHead
        title="Hitung sisa bawa pulang"
        mark="Belum disetor"
      />

      <section className="sheet sheet--top">
        {result ? (
          <p className={negative ? 'strip strip--minus' : 'strip'} aria-hidden="true">
            <span>Sisa</span>
            <strong>
              Rp {negative ? '\u2212' : ''}
              {formatNumber(Math.abs(result.net))}
            </strong>
          </p>
        ) : null}

        <form className="calc" onSubmit={(event) => event.preventDefault()} noValidate aria-labelledby="calc-title">
          <h2 id="calc-title" className="section-title">
            Isian narik
          </h2>
          <label className="field" htmlFor="calc-trips">
            <span className="label">Jumlah perjalanan</span>
            <input
              id="calc-trips"
              className="input input--num input--big"
              inputMode="numeric"
              value={inputs.trips === 0 ? '' : String(inputs.trips)}
              placeholder="0"
              aria-invalid={inputs.trips < 1 ? true : undefined}
              aria-describedby={problem ? 'calc-error' : undefined}
              onChange={(event) => update({ trips: Number(event.target.value.replace(/[^0-9]/g, '')) || 0 })}
            />
          </label>
          <label className="field" htmlFor="calc-avg">
            <span className="label">Rata-rata per perjalanan</span>
            <MoneyInput id="calc-avg" value={inputs.avg} onChange={(value) => update({ avg: value })} />
          </label>
          <label className="field" htmlFor="calc-fuel">
            <span className="label">Bensin</span>
            <MoneyInput id="calc-fuel" value={inputs.fuel} onChange={(value) => update({ fuel: value })} />
          </label>
          <label className="field" htmlFor="calc-rental">
            <span className="label">Setoran ke pemilik</span>
            <MoneyInput id="calc-rental" value={inputs.rental} onChange={(value) => update({ rental: value })} />
          </label>
          {problem ? (
            <p className="error" id="calc-error" role="alert">
              {problem}
            </p>
          ) : (
            <p className="status">Angka awal: narik motor sore di Jakarta Selatan. Ganti sesuai ongkir di daerahmu.</p>
          )}
        </form>

        <div className="figure figure--calc" aria-live="polite">
          <p className="label">Perkiraan sisa bawa pulang</p>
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
                  <dt>Setoran ke pemilik</dt>
                  <dd>{result.rental > 0 ? <>&minus;{formatNumber(result.rental)}</> : 0}</dd>
                </div>
                <div className="ledger__row ledger__row--sum">
                  <dt>Sisa bawa pulang</dt>
                  <dd>{negative ? '\u2212' : ''}{formatNumber(Math.abs(result.net))}</dd>
                </div>
              </dl>
              <p className="figure__note">
                {negative
                  ? 'Bensin dan setoran lebih besar dari pendapatan. Tambah perjalanan, cari jam ramai, atau tawar setoran dulu.'
                  : `Bersih Rp ${formatNumber(result.perTrip)} per perjalanan.${
                      result.perTrip < 25000
                        ? ' Tipis: ambil order yang cepat muter dan kurangi jarak kosong antar jemput.'
                        : ''
                    }`}
              </p>
            </>
          ) : (
            <p className="empty">Isi jumlah perjalanan dan rata-rata per perjalanan. Hasilnya muncul di sini.</p>
          )}
        </div>
      </section>
      {result ? <SlipFoot label="Jumlah perkiraan" value={`Rp ${negative ? '\u2212' : ''}${formatNumber(Math.abs(result.net))}`} /> : null}
    </>
  );
}
