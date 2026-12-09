const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
  }).format(value);
}

function parseDay(iso: string) {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
}

export function formatDay(iso: string) {
  const { month, day } = parseDay(iso);
  return `${day} ${MONTHS[month - 1]}`;
}

export function formatPeriod(startIso: string, endIso: string) {
  const start = parseDay(startIso);
  const end = parseDay(endIso);
  if (start.year !== end.year) {
    return `${start.day} ${MONTHS[start.month - 1]} ${start.year} sampai ${end.day} ${MONTHS[end.month - 1]} ${end.year}`;
  }
  if (start.month !== end.month) {
    return `${start.day} ${MONTHS[start.month - 1]} sampai ${end.day} ${MONTHS[end.month - 1]} ${end.year}`;
  }
  return `${start.day} sampai ${end.day} ${MONTHS[end.month - 1]} ${end.year}`;
}

export function isoWeekNumber(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - weekday);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  return Math.ceil(((date.getTime() - yearStart) / 86400000 + 1) / 7);
}

export function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(value);
}

export function parseDigits(text: string) {
  const digits = text.replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

export function weekBounds(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  const weekday = date.getUTCDay() || 7;
  const start = new Date(date.getTime() - (weekday - 1) * 86400000);
  const end = new Date(start.getTime() + 6 * 86400000);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}
