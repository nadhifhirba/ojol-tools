'use client';

import { FormEvent, useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { formatRupiah } from '@/lib/format';

type Inputs = { trips: number; avg: number; fuel: number; rental: number };

const START: Inputs = { trips: 16, avg: 42000, fuel: 65000, rental: 0 };

function compute({ trips, avg, fuel, rental }: Inputs) {
  const gross = trips * avg;
  const net = gross - fuel - rental;
  return { gross, fuel, rental, net, perTrip: trips > 0 ? Math.round(net / trips) : 0 };
}

export function CalculatorView() {
  const [inputs, setInputs] = useState<Inputs>(START);
  const [shown, setShown] = useState<Inputs | null>(START);
  const [error, setError] = useState('');

  const stale = shown !== null && JSON.stringify(shown) !== JSON.stringify(inputs);
  const result = shown ? compute(shown) : null;
  const negative = result ? result.net < 0 : false;

  const update = (patch: Partial<Inputs>) => {
    setInputs((current) => ({ ...current, ...patch }));
    setError('');
  };

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inputs.trips < 1) {
      setError('Isi jumlah perjalanan minimal 1, kalau tidak tidak ada yang bisa dihitung.');
      setShown(null);
      return;
    }
    if (inputs.avg < 1) {
      setError('Isi rata-rata pendapatan per trip.');
      setShown(null);
      return;
    }
    setShown(inputs);
  }

  let stampText = 'Estimasi';
  if (stale) stampText = 'Hitung ulang';
  else if (negative) stampText = 'Minus';

  return (
    <div className="shell page">
      <div className="slip">
        <header className="slip__head">
          <div>
            <h1 className="page-title">Hitung sisa bawa pulang</h1>
            <p className="slip__week">Perkiraan satu shift, sebelum berangkat.</p>
          </div>
        </header>

        <div className="slip__body slip__body--even">
          <form className="slip__form" onSubmit={submit} noValidate aria-labelledby="form-title">
            <h2 id="form-title" className="block__title">
              Isian shift
            </h2>

            <label className="field" htmlFor="calc-trips">
              <span className="field__label">Jumlah perjalanan</span>
              <input
                id="calc-trips"
                className="input input--plain-num"
                inputMode="numeric"
                value={inputs.trips === 0 ? '' : String(inputs.trips)}
                placeholder="0"
                aria-invalid={error && inputs.trips < 1 ? true : undefined}
                aria-describedby={error ? 'calc-error' : undefined}
                onChange={(event) => update({ trips: Number(event.target.value.replace(/[^0-9]/g, '')) || 0 })}
              />
            </label>
            <label className="field" htmlFor="calc-avg">
              <span className="field__label">Rata-rata pendapatan per trip</span>
              <MoneyInput id="calc-avg" value={inputs.avg} onChange={(value) => update({ avg: value })} />
            </label>
            <label className="field" htmlFor="calc-fuel">
              <span className="field__label">Biaya bensin</span>
              <MoneyInput id="calc-fuel" value={inputs.fuel} onChange={(value) => update({ fuel: value })} />
            </label>
            <label className="field" htmlFor="calc-rental">
              <span className="field__label">Sewa motor atau mobil</span>
              <MoneyInput id="calc-rental" value={inputs.rental} onChange={(value) => update({ rental: value })} />
            </label>

            {error ? (
              <p className="field__error" id="calc-error" role="alert">
                {error}
              </p>
            ) : null}

            <button className="btn btn--wide btn--big" type="submit">
              Hitung sisa bawa pulang
            </button>
            <p className="form__status">Angka awal contoh shift motor sore. Ganti sesuai ongkir di daerahmu.</p>
          </form>

          <section className="slip__result" aria-labelledby="result-title" aria-live="polite">
            <h2 id="result-title" className="block__title">
              Hasil hitungan
            </h2>

            {result ? (
              <>
                <div className="box box--hero">
                  <p className="box__label">Sisa bawa pulang</p>
                  <p className={negative ? 'amount amount--minus' : 'amount'}>{formatRupiah(result.net)}</p>
                  <p className={stale || negative ? 'stamp stamp--open stamp--inline' : 'stamp stamp--draft stamp--inline'}>
                    {stampText}
                  </p>
                </div>

                <table className="table table--calc">
                  <tbody>
                    <tr>
                      <th scope="row">Pendapatan kotor</th>
                      <td className="num">{formatRupiah(result.gross)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Bensin</th>
                      <td className="num">− {formatRupiah(result.fuel)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Sewa</th>
                      <td className="num">− {formatRupiah(result.rental)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Bersih per trip</th>
                      <td className="num">{formatRupiah(result.perTrip)}</td>
                    </tr>
                  </tbody>
                </table>

                <p className="slip__foot">
                  {negative
                    ? 'Bensin dan sewa lebih besar dari pendapatan. Tambah perjalanan, cari jam ramai, atau tekan biaya sewa dulu.'
                    : 'Kalau sisanya tipis, ambil order yang muter cepat dan kurangi jarak kosong antar jemput.'}
                </p>
              </>
            ) : (
              <p className="empty">Isi perjalanan dan pendapatan, lalu tekan Hitung sisa bawa pulang.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
