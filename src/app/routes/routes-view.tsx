'use client';

import type { CSSProperties } from 'react';
import { SlipHead } from '@/components/slip-head';
import { useOjolStore } from '@/lib/store';

const HOT_ZONES = [
  'Stasiun Gambir, Dukuh Atas dan Sudirman paling cepat memutar order di jam berangkat kerja.',
  'Bandara Soetta tetap stabil waktu cuaca jelek dan jadwal penerbangan sedang padat.',
  'Mall besar seperti Kota Kasablanka, Blok M dan Kelapa Gading ramai di jam makan dan akhir pekan.',
];

const FIRST = 5;
const LAST = 24;
const SPAN = LAST - FIRST;
const MARKS = [5, 8, 11, 14, 17, 20, 23];

function toHour(text: string) {
  const [hour, minute] = text.trim().split('.').map(Number);
  return hour + (minute || 0) / 60;
}

function windows(peakHours: string) {
  return peakHours.split(',').map((part) => {
    const [from, to] = part.split('-').map(toHour);
    return { from, to, label: part.trim() };
  });
}

function place(from: number, to: number): CSSProperties {
  return {
    left: `${((from - FIRST) / SPAN) * 100}%`,
    width: `${((to - from) / SPAN) * 100}%`,
  };
}

export function RoutesView() {
  const { waitingSpots, communityTips } = useOjolStore();

  return (
    <>
      <SlipHead
        title="Titik tunggu dan jam ramai"
        fields={[
          { label: 'Wilayah', value: 'Jabodetabek' },
          { label: 'Dicatat', value: `${waitingSpots.length} titik, Desember 2026` },
        ]}
      />

      <section className="sheet sheet--top" aria-labelledby="clock-title">
        <div className="clock">
          <h2 id="clock-title" className="section-title">
            Jam ramai per titik
          </h2>
          <div className="clock__ruler" aria-hidden="true">
            {MARKS.map((mark) => (
              <span key={mark} style={{ left: `${((mark - FIRST) / SPAN) * 100}%` }}>
                {String(mark).padStart(2, '0')}
              </span>
            ))}
          </div>
          <ol className="spots">
            {waitingSpots.map((spot, index) => (
              <li key={spot.id} className="spot">
                <div className="spot__name">
                  <span className="spot__no">{String(index + 1).padStart(2, '0')}</span>
                  <h3>{spot.name}</h3>
                  <p>
                    {spot.area}, nilai {spot.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 })}
                  </p>
                </div>
                <div className="spot__track">
                  {windows(spot.peakHours).map((slot) => (
                    <span key={slot.label} className="spot__bar" style={place(slot.from, slot.to)}>
                      <span className="sr">Ramai {slot.label}</span>
                    </span>
                  ))}
                </div>
                <p className="spot__note">
                  <span className="spot__hours">{spot.peakHours.replace(/-/g, '\u2013')}</span> {spot.notes}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sheet" aria-labelledby="zones-title">
        <div className="zones">
          <h2 id="zones-title" className="section-title">
            Tiga jalur paling ramai
          </h2>
          <ol className="lines">
            {HOT_ZONES.map((zone, index) => (
              <li key={zone}>
                <span className="lines__no">{index + 1}</span>
                <p>{zone}</p>
              </li>
            ))}
          </ol>
          <h2 className="section-title section-title--gap">Supaya aman</h2>
          <p className="prose">
            Pilih area terang, akses keluar jelas, dan titik tunggu yang tidak menutup arus kendaraan. Kalau order sepi
            lebih dari dua puluh menit, pindah sebelum jam ramai berganti.
          </p>
        </div>
        <div className="advice">
          <h2 className="section-title">Saran dari driver lain</h2>
          <ol className="lines">
            {communityTips.slice(0, 4).map((tip) => (
              <li key={tip.id}>
                <span className="lines__no">{tip.author}</span>
                <p>
                  {tip.content} <span className="lines__meta">{tip.location}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
