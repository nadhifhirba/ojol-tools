'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { SlipHead } from '@/components/slip-head';
import { tie } from '@/lib/format';
import { useOjolStore } from '@/lib/store';

const HOT_ZONES = [
  'Stasiun Gambir dan Dukuh Atas paling cepat memutar order di jam berangkat kerja.',
  'Bandara Soetta tetap stabil waktu cuaca jelek dan jadwal penerbangan sedang padat.',
  'Kota Kasablanka, Kuningan City dan Mall Kelapa Gading ramai di jam makan dan akhir pekan.',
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

const wibClock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

function wibHour(date: Date) {
  const parts = wibClock.formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return get('hour') + get('minute') / 60;
}

function clock(hour: number) {
  const whole = Math.floor(hour);
  const minutes = Math.round((hour - whole) * 60);
  return `${String(whole).padStart(2, '0')}.${String(minutes).padStart(2, '0')}`;
}

type Slot = ReturnType<typeof windows>[number];

function status(slots: Slot[], now: number | null) {
  if (now === null) return null;
  const current = slots.find((slot) => now >= slot.from && now < slot.to);
  if (current) return { kind: 'on', text: 'Ramai sekarang', after: `sampai ${clock(current.to)}`, slot: current };
  const next = slots.filter((slot) => slot.from > now).sort((a, b) => a.from - b.from)[0];
  if (!next) return { kind: 'done', text: 'Jam ramai hari ini sudah lewat', after: '', slot: null };
  const minutes = Math.round((next.from - now) * 60);
  if (minutes <= 60) return { kind: 'soon', text: `Ramai mulai ${clock(next.from)}`, after: `${minutes} menit lagi`, slot: next };
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return { kind: 'later', text: `Sepi sampai ${clock(next.from)}`, after: `${hours} jam${rest ? ` ${rest} menit` : ''} lagi`, slot: next };
}

export function RoutesView() {
  const { waitingSpots, communityTips } = useOjolStore();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const read = () => {
      setNow(wibHour(new Date()));
    };
    read();
    const timer = window.setInterval(read, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const inRange = now !== null && now >= FIRST && now <= LAST;

  const ordered = waitingSpots
    .map((spot) => {
      const slots = windows(spot.peakHours);
      const state = status(slots, now);
      const rank =
        !state
          ? 0
          : state.kind === 'on'
            ? 10 - spot.rating
            : state.kind === 'done'
              ? 3000
              : 100 + (state.slot ? state.slot.from - (now ?? 0) : 0) * 60;
      return { spot, slots, state, rank };
    })
    .sort((a, b) => a.rank - b.rank || b.spot.rating - a.spot.rating);
  const hotCount = ordered.filter((row) => row.state?.kind === 'on').length;
  const nowStyle: CSSProperties | undefined = inRange ? { left: `${(((now as number) - FIRST) / SPAN) * 100}%` } : undefined;

  return (
    <>
      <SlipHead title="Titik tunggu dan jam ramai" />

      <section className="sheet sheet--top" aria-labelledby="clock-title">
        <div className="clock">
          <h2 id="clock-title" className="section-title">
            Jam ramai per titik
          </h2>
          <p className="legend">
            <span className="legend__item">
              <span className="legend__bar" aria-hidden="true" />
              Ramai sekarang
            </span>
            <span className="legend__item">
              <span className="legend__bar legend__bar--next" aria-hidden="true" />
              Ramai nanti
            </span>
            <span className="legend__item">
              <span className="legend__bar legend__bar--past" aria-hidden="true" />
              Sudah lewat
            </span>
            <span className="legend__item">
              <span className="legend__now" aria-hidden="true" />
              {inRange ? `Sekarang, pukul ${clock(now as number)} WIB` : 'Sekarang (di luar jam 05.00 sampai 24.00)'}
            </span>
          </p>
          {now !== null ? (
            <p className="clock__order">
              {hotCount > 0
                ? `Diurutkan dari yang ramai sekarang: ${hotCount} titik sedang ramai, lalu yang paling cepat ramai.`
                : 'Belum ada titik yang ramai sekarang. Diurutkan dari yang paling cepat ramai.'}
            </p>
          ) : null}
          <div className="clock__ruler" aria-hidden="true">
            {MARKS.map((mark) => (
              <span key={mark} style={{ left: `${((mark - FIRST) / SPAN) * 100}%` }}>
                {String(mark).padStart(2, '0')}
              </span>
            ))}
          </div>
          <ol className="spots">
            {ordered.map(({ spot, slots, state }, index) => {
              return (
                <li key={spot.id} className={state?.kind === 'done' ? 'spot spot--done' : 'spot'}>
                  <div className="spot__name">
                    <h3>{spot.name}</h3>
                    <p>
                      {spot.area}, skor driver {spot.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 })}&nbsp;dari&nbsp;5
                    </p>
                    {state ? (
                      <p className="spot__when">
                        <span className={`spot__state spot__state--${state.kind}`}>{state.text}</span>
                        {state.after ? <span className="spot__after">{state.after}</span> : null}
                      </p>
                    ) : null}
                  </div>
                  <div className="spot__track" role="img" aria-label={`Jam ramai ${spot.name}: ${spot.peakHours}`}>
                    {slots.map((slot) => {
                      const past = now !== null && slot.to <= now;
                      const later = now !== null && slot.from > now;
                      return (
                        <span
                          key={slot.label}
                          className={past ? 'spot__bar spot__bar--past' : later ? 'spot__bar spot__bar--next' : 'spot__bar'}
                          style={place(slot.from, slot.to)}
                        />
                      );
                    })}
                    {nowStyle ? <span className="spot__now" style={nowStyle} aria-hidden="true" /> : null}
                  </div>
                  <p className="spot__note">
                    <span className="spot__hours">{spot.peakHours.replace(/-/g, '\u2013').replace(/,/g, ',')}</span> {tie(spot.notes)}
                  </p>
                  <span className="sr">Titik {index + 1}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="sheet" aria-labelledby="zones-title">
        <div className="zones">
          <h2 id="zones-title" className="section-title">
            Tiga titik paling ramai
          </h2>
          <ol className="lines">
            {HOT_ZONES.map((zone, index) => (
              <li key={index}>
                <span className="lines__no">{index + 1}</span>
                <p>{tie(zone)}</p>
              </li>
            ))}
          </ol>
          <h2 className="section-title section-title--gap">Supaya aman</h2>
          <p className="prose">
            {tie(
              'Pilih area terang, akses keluar jelas, dan titik tunggu yang tidak menutup arus kendaraan. Kalau order sepi lebih dari dua puluh menit, pindah sebelum jam ramai berganti.',
            )}
          </p>
        </div>
        <div className="advice">
          <h2 className="section-title">Saran dari driver lain</h2>
          <ol className="lines">
            {communityTips.slice(0, 4).map((tip) => (
              <li key={tip.id}>
                <span className="lines__no">{tip.author}</span>
                <p>
                  {tie(tip.content)}
                  <span className="lines__meta">Titik: {tip.location}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
