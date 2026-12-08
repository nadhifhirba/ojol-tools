'use client';

import { useOjolStore } from '@/lib/store';

const HOT_ZONES = [
  'Stasiun Gambir, Dukuh Atas dan Sudirman paling cepat memutar order di jam berangkat kerja.',
  'Bandara Soetta tetap stabil waktu cuaca jelek dan jadwal penerbangan sedang padat.',
  'Mall besar seperti Kota Kasablanka, Blok M dan Kelapa Gading ramai di jam makan dan akhir pekan.',
];

export function RoutesView() {
  const { waitingSpots, communityTips } = useOjolStore();

  return (
    <div className="shell page">
      <div className="page-head">
        <h1 className="page-title">Rute harian</h1>
        <p className="page-lede">
          Enam titik tunggu di Jakarta dengan jam ramainya, plus tiga jalur yang paling sering memberi
          order pendek.
        </p>
      </div>

      <div className="sheet">
        <section className="block block--first" aria-labelledby="zones-title">
        <h2 id="zones-title" className="block__title">
          Tiga jalur paling ramai
        </h2>
        <ol className="zones">
          {HOT_ZONES.map((zone) => (
            <li key={ zone }>
              <p>{zone}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="block" aria-labelledby="spots-title">
        <h2 id="spots-title" className="block__title">
          Titik tunggu
        </h2>
        <p className="block__lede">
          Urutan dari yang paling sering dipakai. Jam ramai bergeser waktu hujan atau ada event besar.
        </p>

        <table className="table table--spots">
          <thead>
            <tr>
              <th scope="col">Titik</th>
              <th scope="col" className="num">
                Rating
              </th>
              <th scope="col">Jam ramai</th>
            </tr>
          </thead>
          <tbody>
            {waitingSpots.map((spot) => (
              <tr key={ spot.id }>
                <th scope="row">
                  {spot.name}
                  <span className="sub">
                    {spot.area}. {spot.notes}
                  </span>
                  <span className="sub sub--tags">{spot.tags.join(', ')}</span>
                </th>
                <td className="num labelled" data-label="Rating">
                  {spot.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 })}
                </td>
                <td className="labelled" data-label="Jam ramai">
                  {spot.peakHours}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="block" aria-labelledby="tips-title">
        <h2 id="tips-title" className="block__title">
          Saran driver
        </h2>
        <p className="block__lede">Enam catatan yang paling sering dibuka di papan.</p>

        <div className="notes notes--two">
          {communityTips.slice(0, 6).map((tip) => (
            <article className="note" key={ tip.id }>
              <div className="note__head">
                <p className="note__meta">
                  <span className="note__author">{tip.author}</span>
                  <span>{tip.role}</span>
                  <span>{tip.location}</span>
                </p>
                <p className="note__likes">{tip.likes} suka</p>
              </div>
              <p className="note__text">{tip.content}</p>
            </article>
          ))}
        </div>

        <aside className="note-block">
          <h3>Catatan aman</h3>
          <p>
            Pilih area terang, akses keluar yang jelas, dan titik tunggu yang tidak menutup arus
            kendaraan. Kalau order sepi lebih dari dua puluh menit, pindah sebelum jam ramai berganti.
          </p>
        </aside>
      </section>
      </div>
    </div>
  );
}
