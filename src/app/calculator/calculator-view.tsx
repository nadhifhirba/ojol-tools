'use client';

import { useMemo, useState } from 'react';
import { formatRupiah } from '@/lib/format';

export function CalculatorView() {
  const [trips, setTrips] = useState(16);
  const [avgEarnings, setAvgEarnings] = useState(42000);
  const [fuelCost, setFuelCost] = useState(65000);
  const [rentalCost, setRentalCost] = useState(0);

  const result = useMemo(() => {
    const gross = trips * avgEarnings;
    const afterFuel = gross - fuelCost;
    const net = gross - fuelCost - rentalCost;
    const perTrip = trips > 0 ? net / trips : 0;
    return { gross, afterFuel, net, perTrip };
  }, [trips, avgEarnings, fuelCost, rentalCost]);

  const negative = result.net < 0;

  return (
    <div className="shell page">
      <div className="page-head">
        <h1 className="page-title">Hitung</h1>
        <p className="page-lede">
          Isi angka shift yang kamu rencanakan. Bensin dan sewa langsung dipotong, jadi kelihatan sisa
          bersih yang benar-benar dibawa pulang.
        </p>
      </div>

      <div className="split split--even">
        <section className="sheet rise" aria-labelledby="form-title">
          <h2 id="form-title" className="block__title">
            Isian shift
          </h2>

          <div className="form">
            <label className="field">
              <span className="field__label">Jumlah trip</span>
              <input
                className="input"
                type="number"
                min={0}
                inputMode="numeric"
                value={trips}
                onChange={(event) => setTrips(Number(event.target.value || 0))}
              />
            </label>

            <label className="field">
              <span className="field__label">Rata-rata pendapatan per trip</span>
              <span className="field__control">
                <span className="field__unit">Rp</span>
                <input
                  className="input input--num"
                  type="number"
                  min={0}
                  step={1000}
                  inputMode="numeric"
                  value={avgEarnings}
                  onChange={(event) => setAvgEarnings(Number(event.target.value || 0))}
                />
              </span>
            </label>

            <label className="field">
              <span className="field__label">Biaya bensin</span>
              <span className="field__control">
                <span className="field__unit">Rp</span>
                <input
                  className="input input--num"
                  type="number"
                  min={0}
                  step={5000}
                  inputMode="numeric"
                  value={fuelCost}
                  onChange={(event) => setFuelCost(Number(event.target.value || 0))}
                />
              </span>
            </label>

            <label className="field">
              <span className="field__label">Sewa motor atau mobil</span>
              <span className="field__control">
                <span className="field__unit">Rp</span>
                <input
                  className="input input--num"
                  type="number"
                  min={0}
                  step={5000}
                  inputMode="numeric"
                  value={rentalCost}
                  onChange={(event) => setRentalCost(Number(event.target.value || 0))}
                />
              </span>
            </label>
          </div>

          <p className="tally__note">
            Angka awal sudah diisi contoh shift motor sore. Ganti sesuai ongkir di daerahmu.
          </p>
        </section>

        <section className="sheet" aria-labelledby="result-title">
          <h2 id="result-title" className="block__title">
            Sisa untuk dibawa pulang
          </h2>

          <dl className="ledger">
            <div className="ledger__row">
              <dt>Pendapatan kotor</dt>
              <dd>{formatRupiah(result.gross)}</dd>
            </div>
            <div className="ledger__row">
              <dt>Bensin</dt>
              <dd>{formatRupiah(fuelCost)}</dd>
            </div>
            <div className="ledger__row">
              <dt>Sewa</dt>
              <dd>{formatRupiah(rentalCost)}</dd>
            </div>
          </dl>

          <div className="total">
            <p className="total__label">Sisa bersih</p>
            <p className="amount">{formatRupiah(result.net)}</p>
            <p className="stamp stamp--draft">{negative ? 'Minus' : 'Estimasi'}</p>
          </div>

          <dl className="ledger ledger--tight">
            <div className="ledger__row">
              <dt>Setelah bensin</dt>
              <dd>{formatRupiah(result.afterFuel)}</dd>
            </div>
            <div className="ledger__row">
              <dt>Net per trip</dt>
              <dd>{formatRupiah(result.perTrip)}</dd>
            </div>
          </dl>

          <p className="tally__note">
            {negative
              ? 'Bensin dan sewa lebih besar dari pendapatan. Tambah trip, cari jam ramai, atau tekan biaya sewa dulu.'
              : 'Kalau sisa bersih tipis, ambil order yang muter cepat dan kurangi jarak kosong antar jemput.'}
          </p>
        </section>
      </div>
    </div>
  );
}
