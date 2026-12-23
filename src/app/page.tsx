'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { MoneyInput } from '@/components/money-input';
import { SlipHead } from '@/components/slip-head';
import { formatDay, formatKm, formatNumber, formatPeriod, formatPeriodShort, isoWeekNumber, tie, weekBounds } from '@/lib/format';
import { useOjolStore, type EarningsEntry } from '@/lib/store';
import { useToday } from '@/lib/today';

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

const GOAL_MIN = 100000;
const LIMIT = { trips: 80, km: 400, earnings: 3000000, tips: 1000000, expenses: 2000000, target: 50000000 };
const UNDO_SECONDS = 8;

const blank = (date: string): Draft => ({ date, from: '', to: '', trips: 0, distance: '', earnings: 0, tips: 0, expenses: 0 });

const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const DAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function addDays(iso: string, count: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

function weekday(iso: string) {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

function shortDay(iso: string) {
  return `${Number(iso.slice(8))} ${MONTH_SHORT[Number(iso.slice(5, 7)) - 1]}`;
}

function parseKm(text: string) {
  return Number(text.replace(',', '.'));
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

function sameDraft(a: Draft, b: Draft) {
  return (
    a.from.trim() === b.from.trim() &&
    a.to.trim() === b.to.trim() &&
    a.trips === b.trips &&
    parseKm(a.distance || '0') === parseKm(b.distance || '0') &&
    a.earnings === b.earnings &&
    a.tips === b.tips &&
    a.expenses === b.expenses
  );
}

function cell(value: number) {
  return value === 0 ? <span aria-label="nol">&ndash;</span> : formatNumber(value);
}

function stampDate(iso: string) {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year.slice(2)}`;
}

function kmProblem(text: string) {
  const value = text.trim();
  if (!value) return 'Isi jarak total hari ini, contoh 52,4.';
  if (value.startsWith('-')) return 'Jarak tidak boleh minus.';
  if (!/^\d+([.,]\d{1,2})?$/.test(value)) return 'Format jarak salah. Tulis angka dengan koma, contoh 52,4.';
  if (parseKm(value) <= 0) return 'Jarak harus lebih dari 0 km.';
  if (parseKm(value) > LIMIT.km) return `Terlalu jauh: maksimal ${LIMIT.km} km per hari.`;
  return '';
}

export default function SlipPage() {
  const entries = useOjolStore((state) => state.earningsEntries);
  const settled = useOjolStore((state) => state.settled);
  const settledOn = useOjolStore((state) => state.settledOn);
  const settledWeek = useOjolStore((state) => state.settledWeek);
  const settleWeek = useOjolStore((state) => state.settleWeek);
  const unsettleWeek = useOjolStore((state) => state.unsettleWeek);
  const addEarningEntry = useOjolStore((state) => state.addEarningEntry);
  const target = useOjolStore((state) => state.target);
  const setTarget = useOjolStore((state) => state.setTarget);
  const prefill = useOjolStore((state) => state.prefill);
  const setPrefill = useOjolStore((state) => state.setPrefill);
  const today = useToday();
  const ready = useOjolStore((state) => state.ready);

  const [back, setBack] = useState(false);
  const prevBounds = weekBounds(addDays(today, -7));
  const prevWeekNo = isoWeekNumber(prevBounds.start);
  const thisWeekNo = isoWeekNumber(today);
  const hasPrev = entries.some((entry) => entry.date >= prevBounds.start && entry.date <= prevBounds.end);
  const anchor = back && hasPrev ? addDays(today, -7) : today;
  const viewingPast = anchor !== today;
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
  const prevKept = entries
    .filter((entry) => entry.date >= prevBounds.start && entry.date <= prevBounds.end)
    .reduce((sum, entry) => sum + entry.earnings + entry.tips - entry.expenses, 0);
  const blankWeek = ready && week.length === 0;
  const dayPeak = week.reduce((peak, entry) => Math.max(peak, entry.trips), 0);
  const perTrip = tripCount > 0 ? Math.round(kept / tripCount) : 0;
  const stamped = settled && settledWeek === start && week.length > 0;

  const openBefore = days.filter((day) => day < today && !week.some((entry) => entry.date === day));
  const missingBefore = viewingPast ? [] : openBefore;
  const defaultDraft = (): Draft => {
    const current = entries.find((entry) => entry.date === today);
    return current ? fromEntry(current) : blank(today);
  };
  const [draft, setDraft] = useState<Draft>(defaultDraft);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState('');
  const [inked, setInked] = useState('');
  const [inputRound, setInputRound] = useState(0);
  const [asking, setAsking] = useState(false);
  const [undoLeft, setUndoLeft] = useState(0);
  const [goalOpen, setGoalOpen] = useState(false);
  const [goalDraft, setGoalDraft] = useState(0);
  const handled = useRef(false);
  const entriesKey = entries.map((entry) => entry.date).join(',');

  useEffect(() => {
    if (handled.current) return;
    setDraft(defaultDraft());
  }, [today, entriesKey]);

  useEffect(() => {
    if (!prefill) return;
    handled.current = true;
    const found = entries.find((entry) => entry.date === prefill.date);
    const base = found ? fromEntry(found) : blank(prefill.date);
    setDraft({ ...base, trips: prefill.trips, earnings: prefill.earnings, tips: prefill.tips, expenses: prefill.expenses });
    setTouched({});
    setConfirming(false);
    setSaved(
      found
        ? `Angka dari halaman Hitung sudah masuk isian ${shortDay(prefill.date)}. Periksa, lalu perbarui catatannya.`
        : `Angka dari halaman Hitung sudah masuk isian ${shortDay(prefill.date)}. Lengkapi rute dan jarak, lalu masukkan ke slip.`,
    );
    setPrefill(null);
    window.setTimeout(() => {
      document.getElementById('catat')?.scrollIntoView({ block: 'start' });
      document.getElementById(found ? 'shift-earn' : 'shift-from')?.focus({ preventScroll: true });
    }, 50);
  }, [prefill, entries, setPrefill]);

  useEffect(() => {
    if (undoLeft <= 0) return;
    const timer = window.setTimeout(() => setUndoLeft((left) => left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [undoLeft]);

  const existing = entries.find((entry) => entry.date === draft.date);
  const replacing = Boolean(existing);
  const dirty = existing ? !sameDraft(draft, fromEntry(existing)) : true;

  const problems = {
    route: !draft.from.trim() || !draft.to.trim() ? 'Isi titik jemput dan tujuan utama.' : '',
    trips:
      draft.trips < 0
        ? 'Perjalanan tidak boleh minus.'
        : draft.trips < 1
          ? 'Isi minimal 1 perjalanan.'
          : draft.trips > LIMIT.trips
            ? `Terlalu banyak: maksimal ${LIMIT.trips} perjalanan per hari.`
            : '',
    km: kmProblem(draft.distance),
    earnings: draft.earnings < 0 ? 'Pendapatan tidak boleh minus.' : draft.earnings < 1 ? 'Isi pendapatan hari ini.' : draft.earnings > LIMIT.earnings ? 'Terlalu besar untuk satu hari.' : '',
    tips: draft.tips < 0 ? 'Tip tidak boleh minus.' : draft.tips > LIMIT.tips ? 'Terlalu besar untuk satu hari.' : '',
    expenses: draft.expenses < 0 ? 'Bensin dan sewa tidak boleh minus.' : draft.expenses > LIMIT.expenses ? 'Terlalu besar untuk satu hari.' : '',
  };
  const blocker = [problems.trips, problems.route, problems.km, problems.earnings, problems.tips, problems.expenses].find(Boolean) ?? '';
  const reason = blocker || (replacing && !dirty ? 'Belum ada yang diubah dari catatan tersimpan.' : '');
  const canSave = reason === '';
  const started = replacing || Object.keys(touched).length > 0 || !sameDraft(draft, blank(draft.date));
  const show = (key: keyof typeof problems) => (touched[key] ? problems[key] : '');
  const touch = (key: string) => setTouched((current) => ({ ...current, [key]: true }));

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    handled.current = true;
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved('');
    setConfirming(false);
  };

  function pickDay(date: string) {
    handled.current = true;
    const found = entries.find((entry) => entry.date === date);
    setDraft(found ? fromEntry(found) : blank(date));
    setTouched({});
    setConfirming(false);
    setSaved('');
  }

  function save() {
    addEarningEntry({
      date: draft.date,
      trips: draft.trips,
      from: draft.from.trim(),
      to: draft.to.trim(),
      distance: Math.round(parseKm(draft.distance) * 10) / 10,
      earnings: draft.earnings,
      tips: draft.tips,
      expenses: draft.expenses,
      notes: '',
    });
    setInked(draft.date);
    setSaved(
      replacing
        ? `Catatan ${shortDay(draft.date)} diperbarui.${stamped ? ' Stempel dilepas, setor lagi kalau sudah pas.' : ''}`
        : `Catatan ${shortDay(draft.date)} sudah masuk slip.`,
    );
    setDraft({ ...draft, from: draft.from.trim(), to: draft.to.trim(), distance: String(Math.round(parseKm(draft.distance) * 10) / 10).replace('.', ',') });
    setInputRound((round) => round + 1);
    setTouched({});
    setConfirming(false);
  }

  function focusEntry() {
    pickDay(today);
    window.setTimeout(() => document.getElementById('shift-from')?.focus({ preventScroll: true }), 0);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;
    if (replacing || stamped) {
      setConfirming(true);
      return;
    }
    save();
  }

  function confirmSettle() {
    settleWeek(start, today);
    setAsking(false);
    setUndoLeft(UNDO_SECONDS);
  }

  function undoSettle() {
    unsettleWeek();
    setUndoLeft(0);
  }

  const period = formatPeriod(start, end);
  const changed = existing && dirty;

  const openDays = days.filter((day) => day >= today && !week.some((entry) => entry.date === day)).length;
  const short = target - kept;
  const tripsPerDay = week.length > 0 ? tripCount / week.length : 0;
  const tripsNeeded = perTrip > 0 ? Math.ceil(short / perTrip) : 0;
  const goalShare = target > 0 ? Math.max(0, Math.min(1, kept / target)) : 0;
  const goalScale = Math.max(target, kept, 1);
  const goalFill = Math.max(0, Math.min(kept, target)) / goalScale;
  const goalOver = short < 0 ? -short / goalScale : 0;
  const goalTick = target / goalScale;
  const goalProblem =
    goalDraft < 1
      ? 'Isi target bawa pulang pekan ini.'
      : goalDraft < GOAL_MIN
        ? `Target pekanan minimal Rp ${formatNumber(GOAL_MIN)}.`
        : goalDraft > LIMIT.target
          ? 'Terlalu besar untuk satu pekan.'
          : '';

  function goalLine() {
    if (short <= 0) return `Target tercapai, lebih Rp ${formatNumber(-short)}. Sisa hari boleh dipakai istirahat.`;
    if (openDays === 0) return `Pekan ${weekNo} sudah habis dan masih kurang Rp ${formatNumber(short)}. Target berikutnya bisa dimulai Senin.`;
    if (perTrip <= 0) return `Sampai ${DAY_NAMES[weekday(end)]}, ${formatDay(end)}. Catat satu hari narik supaya hitungan perjalanan muncul.`;
    return `Sampai ${DAY_NAMES[weekday(end)]}, ${formatDay(end)}. Dengan bersih rata-rata Rp ${formatNumber(perTrip)} per perjalanan, itu kira-kira ${tripsNeeded} perjalanan lagi.`;
  }

  function goalPace() {
    if (short <= 0 || openDays === 0 || perTrip <= 0) return '';
    const perDay = Math.ceil(tripsNeeded / openDays);
    const usual = tripsPerDay > 0 ? Math.round(tripsPerDay) : 0;
    const pace =
      usual > 0 && perDay <= usual
        ? `masih di bawah kebiasaanmu ${usual} perjalanan sehari`
        : usual > 0
          ? `lebih banyak dari kebiasaanmu ${usual} perjalanan sehari`
          : '';
    return `${perDay} per hari di ${openDays} hari tersisa${pace ? `, ${pace}` : ''}.`;
  }

  const summary = (
      <div className={viewingPast ? 'figure figure--wide' : 'figure'}>
        <div className="figure__head">
          <h1 id="sum-label" className="label label--hero">
            Sisa bawa pulang, pekan {weekNo}
          </h1>
          {viewingPast ? (
            <button type="button" className="link figure__switch" onClick={() => setBack(false)}>
              Kembali ke pekan {thisWeekNo}
            </button>
          ) : hasPrev ? (
            <button type="button" className="link figure__switch" onClick={() => setBack(true)}>
              Slip pekan {prevWeekNo}
            </button>
          ) : null}
        </div>
        <p className="figure__meta">
          {`${start.slice(5, 7) === end.slice(5, 7) ? Number(start.slice(8)) : shortDay(start)}\u2013${shortDay(end)} · ST-${thisWeekNo}-${today.slice(2, 4)} · Driver motor, Jaksel`}
        </p>
        {ready ? (
          <p className="figure__amount">
            <span className="figure__unit">Rp</span>
            <span className="figure__digits">{formatNumber(kept)}</span>
          </p>
        ) : (
          <p className="figure__amount figure__amount--wait" aria-busy="true">
            <span className="figure__unit">Rp</span>
            <span className="figure__digits figure__digits--wait" aria-hidden="true" />
            <span className="sr">Membuka slip pekan ini</span>
          </p>
        )}
        {blankWeek && !viewingPast && hasPrev ? (
          <p className="figure__prev">
            {tie(`Pekan ${prevWeekNo} kamu bawa pulang Rp ${formatNumber(prevKept)}.`)}
          </p>
        ) : null}
        <div className="figure__act">
          {blankWeek ? (
            <p className="figure__note">{tie('Angka ini terisi begitu hari narik pertama masuk ke slip.')}</p>
          ) : (
            <p className="figure__note">
              {tie(`${tripCount} perjalanan, ${formatKm(distance)} km.`)} {tie(`Rp ${formatNumber(perTrip)} bersih per perjalanan.`)}
            </p>
          )}
          {stamped || asking || blankWeek || !ready || viewingPast ? null : missingBefore.length ? (
            <p className="stub stub--wait" role="note">
              <span className="stub__text">
                {`Setor bisa setelah ${missingBefore.length} hari lagi dicatat: ${missingBefore.map((day) => `${DAY_SHORT[weekday(day)]}\u00a0${Number(day.slice(8))}`).join(', ')}.`}
              </span>
            </p>
          ) : (
            <button type="button" className="stub" onClick={() => setAsking(true)}>
              <span className="stub__text">{week.length < 7 ? `Setor ${week.length} hari dan stempel` : 'Setor dan stempel lunas'}</span>
              <span className="stub__end" aria-hidden="true">
                {week.length < 7 ? <>{week.length}&nbsp;dari&nbsp;7</> : <>7&nbsp;hari</>}
              </span>
            </button>
          )}
          {asking && !stamped ? (
            <div className="confirm confirm--settle" role="alertdialog" aria-labelledby="settle-ask">
              <p className="confirm__text" id="settle-ask">
                {tie(`Setor Rp ${formatNumber(kept)} untuk ${week.length} hari narik pekan ${weekNo}?`)}
              </p>
              <p className="confirm__sub">{tie('Slip ditandai lunas hari ini. Hari yang belum dicatat masih bisa menyusul, tapi stempelnya lepas dan perlu disetor lagi.')}</p>
              <div className="confirm__row">
                <button type="button" className="press" onClick={confirmSettle}>
                  Ya, setor
                </button>
                <button type="button" className="press press--quiet" onClick={() => setAsking(false)}>
                  Batal
                </button>
              </div>
            </div>
          ) : null}
          {stamped && undoLeft > 0 ? (
            <p className="undo" role="status">
              <span>Distempel lunas.</span>
              <button type="button" className="undo__btn" onClick={undoSettle}>
                Batalkan setor <span className="undo__n">{undoLeft}</span>
              </button>
            </p>
          ) : null}
          {stamped ? (
            <p className="figure__hint">
              {tie(`Pekan ${weekNo} sudah lunas, distempel ${formatDay(settledOn)}. Mengganti catatan hari mana pun di pekan ini melepas stempel dan perlu disetor lagi.`)}
            </p>
          ) : null}
          {stamped || blankWeek || !ready ? null : (
            <p className="figure__hint">
              {viewingPast
                ? `${week.length} hari tercatat di pekan ${weekNo}, belum distempel.`
                : `${week.length} hari tercatat. Stempel jatuh setelah disetor; hari yang belum dicatat bisa menyusul sampai ${formatDay(end)}.`}
            </p>
          )}
        </div>

        {ready && week.length > 0 ? (
          <div className="perday" aria-labelledby="perday-title">
            <h2 id="perday-title" className="label">
              Perjalanan per hari, pekan {weekNo}
            </h2>
            <ol className="perday__row">
              {days.map((day) => {
                const entry = week.find((item) => item.date === day);
                const count = entry?.trips ?? 0;
                return (
                  <li key={day} className={entry ? 'perday__day' : 'perday__day perday__day--off'}>
                    <span className="perday__bar" aria-hidden="true">
                      <span className="perday__fill" style={{ height: `${dayPeak ? (count / dayPeak) * 100 : 0}%` }} />
                    </span>
                    <span className="perday__n">{entry ? count : <span aria-label="belum dicatat">&ndash;</span>}</span>
                    <span className="perday__name">
                      {DAY_SHORT[weekday(day)]}
                      <span className="sr">, {formatDay(day)}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : null}
      </div>

  );

  const goalBlock = viewingPast || !ready ? null : (
    <div className="goal" aria-labelledby="goal-title">
      <h2 id="goal-title" className="label">
        Target bawa pulang pekan {weekNo}
      </h2>
      {target > 0 && !goalOpen ? (
        <>
          <p className="goal__figure">
            {short > 0 && openDays > 0 ? (
              <>
                Kurang Rp {formatNumber(short)}{' '}
<span className="goal__of">dari Rp&nbsp;{formatNumber(target)}</span>
              </>
            ) : (
              <>
                Rp {formatNumber(kept)} <span className="goal__of">dari Rp&nbsp;{formatNumber(target)}</span>
              </>
            )}
          </p>
          <div
            className={short <= 0 ? 'goal__bar goal__bar--done' : 'goal__bar'}
            role="progressbar"
            aria-label="Kemajuan target pekan ini"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(goalShare * 100)}
          >
            <span className="goal__fill" style={{ width: `${goalFill * 100}%` }} />
            {goalOver > 0 ? <span className="goal__over" style={{ left: `${goalTick * 100}%`, width: `${goalOver * 100}%` }} /> : null}
            <span className="goal__tick" style={{ left: `${goalTick * 100}%` }} />
          </div>
          <p className="goal__line">{tie(goalLine())}</p>
          {goalPace() ? <p className="goal__line goal__line--pace">{tie(goalPace())}</p> : null}
          <button
            type="button"
            className="link goal__edit"
            onClick={() => {
              setGoalDraft(target);
              setGoalOpen(true);
            }}
          >
            Ubah target
          </button>
        </>
      ) : (
        <form
          className="goal__form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (goalProblem) return;
            setTarget(goalDraft);
            setGoalOpen(false);
          }}
        >
          <p className="goal__ask">{tie('Berapa yang mau dibawa pulang pekan ini? Slip menghitung sisa perjalanan dari rata-rata bersihmu sendiri.')}</p>
          <div className="field">
            <label className="label" htmlFor="goal-amount">
              Target bersih
            </label>
            <MoneyInput
              id="goal-amount"
              value={goalDraft}
              max={LIMIT.target}
              maxMessage="Terlalu besar untuk satu pekan."
              min={GOAL_MIN}
              minMessage={`Terlalu kecil untuk target sepekan. Isi minimal Rp ${formatNumber(GOAL_MIN)}, misalnya Rp 1.500.000.`}
              required="Isi target bawa pulang pekan ini."
              onChange={setGoalDraft}
            />
          </div>
          <div className="goal__row">
            <button type="submit" className="press" disabled={Boolean(goalProblem)}>
              Pasang target
            </button>
            {target > 0 ? (
              <button type="button" className="press press--quiet" onClick={() => setGoalOpen(false)}>
                Batal
              </button>
            ) : null}
          </div>
        </form>
      )}
    </div>
  );

  const tripsBlock = (
    <div className="trips">
      <div className="figure__head">
        <h2 id="trips-title" className="section-title">
          Perjalanan pekan {weekNo}
        </h2>
      </div>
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
                <tr key={day} className={inked === day ? 'book__inked' : undefined}>
                  <th scope="row" className="book__date">
                    <span className="book__dow">{DAY_NAMES[weekday(entry.date)]}</span>
                    {formatDay(entry.date)}
                  </th>
                  <td className="book__route">
                    <span className="nowrap">{entry.from}</span> <span aria-hidden="true">&rarr;</span>
                    <span className="sr"> ke </span> <span className="nowrap">{entry.to}</span>
                    <span className="book__sub">{formatKm(entry.distance)}&nbsp;km hari itu</span>
                  </td>
                  <td className="num" data-label="Perjalanan">
                    {entry.trips}
                  </td>
                  <td className="num" data-label="Pendapatan + tip">
                    {cell(entry.earnings + entry.tips)}
                  </td>
                  <td className="num" data-label="Biaya">
                    {cell(entry.expenses)}
                  </td>
                </tr>
              ) : (
                <tr key={day} className="book__off">
                  <th scope="row" className="book__date">
                    <span className="book__dow">{DAY_NAMES[weekday(day)]}</span>
                    {formatDay(day)}
                  </th>
                  <td colSpan={4}>Belum dicatat</td>
                </tr>
              ),
            )}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>
                Total {week.length} hari narik
              </th>
              <td className="num" data-label="Perjalanan">
                {tripCount}
              </td>
              <td className="num" data-label="Pendapatan + tip">
                {cell(gross + tips)}
              </td>
              <td className="num" data-label="Biaya">
                {cell(spend)}
              </td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <div className="book-empty">
          <p className="book-empty__line">{ready ? 'Belum ada setoran pekan ini.' : 'Membuka catatan pekan ini.'}</p>
          {viewingPast || !ready ? null : (
            <a className="press press--quiet" href="#catat" onClick={() => focusEntry()}>
              Catat narik hari ini
            </a>
          )}
        </div>
      )}
      <p className="links">
        {blankWeek || viewingPast ? null : (
          <a className="link" href="#catat" onClick={() => pickDay(today)}>
            Catat narik hari ini
          </a>
        )}
        <Link className="link" href="/calculator">
          Buka halaman Hitung
        </Link>
      </p>
    </div>
  );

  const entryForm = viewingPast ? null : (
    <form id="catat" className="entry" onSubmit={submit} noValidate aria-labelledby="form-title">
      <h2 id="form-title" className="section-title">
        Catat narik
      </h2>

      <fieldset className="days">
        <legend className="label days__legend">
          Hari narik
          <span className="days__key" aria-hidden="true">
            <span className="day__mark day__mark--on" aria-hidden="true" /> sudah dicatat
            <span className="day__mark" aria-hidden="true" /> belum
          </span>
        </legend>
        <div className="days__row">
          {days.map((day) => {
            const future = day > today;
            return (
              <label key={day} className={future ? 'day day--future' : 'day'}>
                <input
                  type="radio"
                  name="hari"
                  className="day__input"
                  checked={draft.date === day}
                  disabled={future}
                  onChange={() => pickDay(day)}
                />
                <span className="day__face">
                  <span className="day__name">{DAY_SHORT[weekday(day)]}</span>
                  <span className="day__no">{Number(day.slice(8))}</span>
                  <span
                    className={
                      week.some((entry) => entry.date === day)
                        ? 'day__mark day__mark--on'
                        : future
                          ? 'day__mark day__mark--none'
                          : 'day__mark'
                    }
                    aria-hidden="true"
                  />
                </span>
              </label>
            );
          })}
        </div>
        <p className="field__hint">
          {DAY_NAMES[weekday(draft.date)]}, {formatDay(draft.date)}
          {replacing ? ', sudah ada catatannya' : ', belum ada catatannya'}.
          {openBefore.filter((day) => day !== draft.date).length
            ? ` Belum dicatat: ${openBefore
                .filter((day) => day !== draft.date)
                .map((day) => `${DAY_SHORT[weekday(day)]} ${Number(day.slice(8))}`)
                .join(', ')}.`
            : ''}
        </p>
      </fieldset>

      <div className="pair pair--stack">
        <label className="field" htmlFor="shift-from">
          <span className="label">Dari</span>
          <input
            id="shift-from"
            className="input"
            value={draft.from}
            placeholder="misal Tebet"
            autoComplete="off"
            aria-invalid={show('route') ? true : undefined}
            aria-describedby={show('route') ? 'shift-route-error' : undefined}
            onBlur={() => touch('route')}
            onChange={(event) => set('from', event.target.value)}
          />
        </label>
        <label className="field" htmlFor="shift-to">
          <span className="label">Ke</span>
          <input
            id="shift-to"
            className="input"
            value={draft.to}
            placeholder="misal Cawang"
            autoComplete="off"
            aria-invalid={show('route') ? true : undefined}
            aria-describedby={show('route') ? 'shift-route-error' : undefined}
            onBlur={() => touch('route')}
            onChange={(event) => set('to', event.target.value)}
          />
        </label>
      </div>
      {show('route') ? (
        <p className="error" id="shift-route-error">
          {show('route')}
        </p>
      ) : null}

      <div className="pair pair--steps">
        <div className="field">
          <label className="label" htmlFor="shift-trips">
            Perjalanan
          </label>
          <MoneyInput
            key={`shift-trips-${draft.date}-${inputRound}`}
            id="shift-trips"
            unit="kali"
            unitAfter
            stepper="perjalanan"
            value={draft.trips}
            max={LIMIT.trips}
            maxMessage={problems.trips}
            required="Isi minimal 1 perjalanan."
            onChange={(value) => set('trips', value)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="shift-km">
            Jarak total
          </label>
          <span className="field__control field__control--step">
            <button
              type="button"
              className="step"
              aria-label="Kurangi jarak 1 km"
              disabled={(parseKm(draft.distance) || 0) <= 0}
              onClick={() => set('distance', String(Math.max(0, Math.ceil((parseKm(draft.distance) || 0)) - 1)))}
            >
              <span aria-hidden="true">−</span>
            </button>
            <input
              id="shift-km"
              className="input input--num"
              inputMode="decimal"
              autoComplete="off"
              value={draft.distance}
              placeholder="0"
              aria-invalid={show('km') ? true : undefined}
              aria-describedby={show('km') ? 'shift-km-error' : undefined}
              onFocus={(event) => event.currentTarget.select()}
              onBlur={() => touch('km')}
              onChange={(event) => set('distance', event.target.value.replace(/[^0-9.,-]/g, ''))}
            />
            <span className="field__unit field__unit--after">km</span>
            <button
              type="button"
              className="step"
              aria-label="Tambah jarak 1 km"
              disabled={(parseKm(draft.distance) || 0) >= LIMIT.km}
              onClick={() => set('distance', String(Math.floor(Math.max(0, (parseKm(draft.distance) || 0))) + 1))}
            >
              <span aria-hidden="true">+</span>
            </button>
          </span>
          {show('km') ? (
            <span className="error" id="shift-km-error">
              {show('km')}
            </span>
          ) : null}
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor="shift-earn">
          Pendapatan
        </label>
        <MoneyInput
          key={`shift-earn-${draft.date}-${inputRound}`}
          id="shift-earn"
          value={draft.earnings}
          max={LIMIT.earnings}
          maxMessage={problems.earnings}
          required="Isi pendapatan hari ini."
          onChange={(value) => set('earnings', value)}
        />
      </div>
      <div className="pair">
        <div className="field">
          <label className="label" htmlFor="shift-tips">
            Tip
          </label>
          <MoneyInput
            key={`shift-tips-${draft.date}-${inputRound}`}
            id="shift-tips"
            value={draft.tips}
            max={LIMIT.tips}
            maxMessage={problems.tips}
            onChange={(value) => set('tips', value)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="shift-spend">
            Bensin dan sewa
          </label>
          <MoneyInput
            key={`shift-spend-${draft.date}-${inputRound}`}
            id="shift-spend"
            value={draft.expenses}
            max={LIMIT.expenses}
            maxMessage={problems.expenses}
            onChange={(value) => set('expenses', value)}
          />
        </div>
      </div>

      {changed ? (
        <p className="warn">
          {stamped
            ? tie(`Catatan ${shortDay(draft.date)} akan diganti. Pekan ini sudah distempel: stempel lunas dilepas dan perlu disetor lagi.`)
            : tie(`Catatan ${shortDay(draft.date)} akan diganti dengan isian di atas.`)}
        </p>
      ) : null}

      {confirming ? (
        <div className="confirm" role="alertdialog" aria-label={replacing ? 'Konfirmasi perbarui catatan' : 'Konfirmasi lepas stempel'}>
          <p className="confirm__text">
            {replacing
              ? tie(`Ganti catatan ${shortDay(draft.date)}? Angka lama hilang.`)
              : tie(`Pekan ${weekNo} sudah distempel lunas. Menambah catatan ${shortDay(draft.date)} melepas stempel, lalu pekan ini perlu disetor lagi.`)}
          </p>
          <div className="confirm__row">
            <button type="button" className="press press--danger" onClick={save}>
              {replacing ? 'Ya, ganti' : 'Ya, tambahkan'}
            </button>
            <button type="button" className="press press--quiet" onClick={() => setConfirming(false)}>
              Batal
            </button>
          </div>
        </div>
      ) : (
        <button
          className={replacing ? 'press press--danger' : 'press'}
          type="submit"
          disabled={!canSave}
          aria-describedby="shift-reason"
        >
          {replacing ? `Perbarui catatan ${shortDay(draft.date)}` : 'Masukkan ke slip'}
        </button>
      )}
      <p className={saved ? 'status status--ok' : 'status'} id="shift-reason" role="status">
        {saved || (canSave || !started ? '' : blocker ? `Belum bisa disimpan. ${reason}` : 'Belum ada perubahan')}
      </p>
    </form>
  );

  const book = (
    <section className="sheet" id="slip" aria-labelledby="trips-title">
      {tripsBlock}
      <div className="tally">
        <dl className="ledger">
          <div className="ledger__row">
            <dt>Pendapatan</dt>
            <dd>{gross ? `Rp ${formatNumber(gross)}` : <span aria-label="nol">&ndash;</span>}</dd>
          </div>
          <div className="ledger__row">
            <dt>Tip</dt>
            <dd>{tips ? `Rp ${formatNumber(tips)}` : <span aria-label="nol">&ndash;</span>}</dd>
          </div>
          <div className="ledger__row">
            <dt>Bensin dan sewa</dt>
            <dd>{spend > 0 ? <>&minus;Rp&nbsp;{formatNumber(spend)}</> : <span aria-label="nol">&ndash;</span>}</dd>
          </div>
          <div className="ledger__row ledger__row--sum">
            <dt>Sisa bawa pulang</dt>
            <dd>Rp&nbsp;{formatNumber(kept)}</dd>
          </div>
        </dl>

        <div className="paraf">
          <p className="paraf__label">Paraf koperasi</p>
          {stamped ? (
            <>
              <p className="stamp" role="img" aria-label={`Lunas, distempel ${formatDay(settledOn)}`}>
                <span className="stamp__word">Lunas</span>
              </p>
              <p className="paraf__when">Distempel {stampDate(settledOn)}</p>
            </>
          ) : (
            <p className="paraf__wait">Menunggu stempel</p>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <div className="home">
      <SlipHead
        fields={[
          { label: 'Penyetor', value: 'Driver motor, Jaksel' },
          { label: `Pekan ${weekNo}`, value: period },
        ]}
        week={`Pekan ${weekNo}, ${formatPeriodShort(start, end)}`}
      />

      <section className="sheet sheet--top" aria-labelledby="sum-label">
        {summary}
        {viewingPast ? null : (
          <div className="side">
            {entryForm}
            {ready && week.length > 0 ? (
              <a className="side__kept" href="#slip">
                <span>
                  Sisa bawa pulang <strong>Rp&nbsp;{formatNumber(kept)}</strong>
                </span>
                <span className="side__kept-go">lihat slip</span>
              </a>
            ) : null}
            {goalBlock}
          </div>
        )}
      </section>
      {book}
    </div>
  );
}
