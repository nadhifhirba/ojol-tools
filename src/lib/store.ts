import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { todayWIB, weekBounds } from './format';

export type EarningsEntry = {
  date: string;
  trips: number;
  from: string;
  to: string;
  distance: number;
  earnings: number;
  tips: number;
  expenses: number;
  notes: string;
};

export type WaitingSpot = {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  rating: number;
  notes: string;
  peakHours: string;
  tags: string[];
};

export type CommunityTip = {
  id: string;
  author: string;
  role: string;
  location: string;
  createdAt: string;
  content: string;
  likes: number;
  mine?: boolean;
};

export type Prefill = {
  date: string;
  trips: number;
  earnings: number;
  tips: number;
  expenses: number;
};

type StoreState = {
  earningsEntries: EarningsEntry[];
  waitingSpots: WaitingSpot[];
  communityTips: CommunityTip[];
  settled: boolean;
  settledOn: string;
  settledWeek: string;
  agreedTips: string[];
  target: number;
  prefill: Prefill | null;
  own: boolean;
  seededFor: string;
  ready: boolean;
  seed: (today: string) => void;
  settleWeek: (week: string, on: string) => void;
  unsettleWeek: () => void;
  setTarget: (value: number) => void;
  setPrefill: (value: Prefill | null) => void;
  addEarningEntry: (entry: EarningsEntry) => void;
  addCommunityTip: (tip: Omit<CommunityTip, 'id' | 'createdAt' | 'likes'>) => void;
  agreeTip: (id: string) => void;
};

export const TODAY = '2026-12-10';

const SAMPLE_DAYS: Omit<EarningsEntry, 'date'>[] = [
  { trips: 11, from: 'Tebet', to: 'Kemang', distance: 49.3, earnings: 221000, tips: 9000, expenses: 36000, notes: '' },
  { trips: 12, from: 'Gambir', to: 'Kuningan', distance: 61.8, earnings: 248000, tips: 17000, expenses: 42000, notes: '' },
  { trips: 9, from: 'Pasar Minggu', to: 'Cawang', distance: 52.4, earnings: 186000, tips: 8000, expenses: 38000, notes: '' },
  { trips: 10, from: 'Senayan', to: 'Blok M', distance: 47.1, earnings: 205000, tips: 0, expenses: 34000, notes: '' },
  { trips: 13, from: 'Dukuh Atas', to: 'Sudirman', distance: 58.6, earnings: 262000, tips: 12000, expenses: 44000, notes: '' },
  { trips: 8, from: 'Blok M', to: 'Fatmawati', distance: 39.2, earnings: 164000, tips: 5000, expenses: 30000, notes: '' },
];

export const SAMPLE_TARGET = 1800000;

function shiftDay(iso: string, count: number) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export function sampleEntries(today: string): EarningsEntry[] {
  const { start } = weekBounds(today);
  const before = Array.from({ length: 7 }, (_, index) => shiftDay(start, index)).filter((day) => day < today);
  const thisWeek = before.length ? before : [today];
  const lastWeek = Array.from({ length: 6 }, (_, index) => shiftDay(start, index - 7));
  return [...lastWeek, ...thisWeek]
    .map((date, index) => ({ ...SAMPLE_DAYS[index % SAMPLE_DAYS.length], date }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

const initialSpots: WaitingSpot[] = [
  {
    id: 'gambir',
    name: 'Stasiun Gambir',
    area: 'Jakarta Pusat',
    lat: -6.1765,
    lng: 106.8306,
    rating: 4.8,
    notes: 'Ramai komuter dan penumpang antar kota. Cocok untuk pagi dan jam pulang kantor.',
    peakHours: '05.30-09.00, 16.00-20.00',
    tags: ['kereta', 'komuter', 'pagi sibuk'],
  },
  {
    id: 'soetta-t3',
    name: 'Bandara Soetta Terminal\u00a03',
    area: 'Tangerang',
    lat: -6.1257,
    lng: 106.6559,
    rating: 4.9,
    notes: 'Order jauh lebih konsisten saat jadwal penerbangan padat dan cuaca buruk.',
    peakHours: '08.00-11.00, 18.00-23.00',
    tags: ['bandara', 'jarak jauh', 'surge'],
  },
  {
    id: 'kokas',
    name: 'Kota Kasablanka',
    area: 'Jakarta Selatan',
    lat: -6.2247,
    lng: 106.842,
    rating: 4.7,
    notes: 'Mall besar, cocok untuk menunggu saat jam makan siang dan akhir pekan.',
    peakHours: '11.00-14.00, 17.00-22.00',
    tags: ['mall', 'kuliner', 'akhir pekan'],
  },
  {
    id: 'kuningan',
    name: 'Kuningan City',
    area: 'Jakarta Selatan',
    lat: -6.2245,
    lng: 106.8283,
    rating: 4.6,
    notes: 'Jam makan siang kantor dan sore pulang kerja. Parkir motor mudah di pintu samping.',
    peakHours: '11.30-14.00, 17.00-21.00',
    tags: ['kantor', 'mall', 'makan siang'],
  },
  {
    id: 'blok-m',
    name: 'Blok M Square',
    area: 'Jakarta Selatan',
    lat: -6.2449,
    lng: 106.7958,
    rating: 4.6,
    notes: 'Bagus untuk perpindahan penumpang antar kawasan dan akses MRT.',
    peakHours: '10.00-13.00, 16.00-21.00',
    tags: ['mrt', 'kuliner', 'transit'],
  },
  {
    id: 'dukuh-atas',
    name: 'Dukuh Atas MRT',
    area: 'Jakarta Pusat',
    lat: -6.1996,
    lng: 106.8239,
    rating: 4.7,
    notes: 'Paling ramai saat commuter jam pulang kantor dan malam weekend.',
    peakHours: '06.30-09.30, 17.00-22.00',
    tags: ['mrt', 'kantor', 'anak muda'],
  },
  {
    id: 'kg',
    name: 'Mall Kelapa Gading',
    area: 'Jakarta Utara',
    lat: -6.1578,
    lng: 106.903,
    rating: 4.5,
    notes: 'Enak buat order keluarga, terutama di jam makan dan sore hari.',
    peakHours: '12.00-14.00, 18.00-21.00',
    tags: ['mall', 'keluarga', 'utara'],
  },
];

const initialTips: CommunityTip[] = [
  {
    id: 'tip-1',
    author: 'Budi',
    role: 'Ojol motor',
    location: 'Gambir',
    createdAt: '2 jam lalu',
    content: 'Kalau habis hujan, geser ke area stasiun. Order pendek banyak dan lebih cepat muter.',
    likes: 18,
  },
  {
    id: 'tip-2',
    author: 'Sari',
    role: 'Driver mobil',
    location: 'Soetta',
    createdAt: '4 jam lalu',
    content: 'Pantau jadwal landing malam. Biasanya order jauh naik menjelang jam 22.00.',
    likes: 24,
  },
  {
    id: 'tip-3',
    author: 'Rian',
    role: 'Ojol motor',
    location: 'Blok M',
    createdAt: '6 jam lalu',
    content: 'Kalau macet parah, pilih jalur putar yang dekat shelter. Waktu tunggu penumpang jadi lebih singkat.',
    likes: 12,
  },
  {
    id: 'tip-4',
    author: 'Nina',
    role: 'Driver mobil',
    location: 'Kuningan',
    createdAt: '8 jam lalu',
    content: 'Jam makan siang itu emas. Fokus antar kantor ke mall atau resto yang punya parkir mudah.',
    likes: 21,
  },
  {
    id: 'tip-5',
    author: 'Deni',
    role: 'Ojol motor',
    location: 'Dukuh Atas',
    createdAt: 'Kemarin',
    content: 'Bawa helm cadangan yang nyaman. Rating naik kalau penumpang merasa aman dan bersih.',
    likes: 16,
  },
  {
    id: 'tip-6',
    author: 'Maya',
    role: 'Driver mobil',
    location: 'Kelapa Gading',
    createdAt: 'Kemarin',
    content: 'Perhatikan sekolah dan pusat les. Setelah jam pulang anak, order keluarga biasanya ramai.',
    likes: 9,
  },
  {
    id: 'tip-7',
    author: 'Arif',
    role: 'Ojol motor',
    location: 'Kemayoran',
    createdAt: 'Kemarin',
    content: 'Isi bensin sebelum sore. Antrean SPBU malam sering bikin hilang 1-2 order.',
    likes: 14,
  },
  {
    id: 'tip-8',
    author: 'Lina',
    role: 'Driver mobil',
    location: 'Senayan',
    createdAt: '2 hari lalu',
    content: 'Kalau ada event, standby di jalan akses lebih dulu. Jangan nunggu terlalu dalam area parkir.',
    likes: 27,
  },
  {
    id: 'tip-9',
    author: 'Agus',
    role: 'Ojol motor',
    location: 'Tebet',
    createdAt: '2 hari lalu',
    content: 'Ambil short trip saat jam sibuk buat jaga arus. Kadang total harian lebih stabil daripada nunggu order besar.',
    likes: 11,
  },
  {
    id: 'tip-10',
    author: 'Rika',
    role: 'Driver mobil',
    location: 'Cakung',
    createdAt: '3 hari lalu',
    content: 'Simpan catatan spot yang sering kasih tip. Area yang rapi dan aman sering bikin pelanggan repeat.',
    likes: 8,
  },
];

export const useOjolStore = create<StoreState>()(
  persist(
    (set) => ({
      earningsEntries: [],
      waitingSpots: initialSpots,
      communityTips: initialTips,
      settled: false,
      settledOn: '',
      settledWeek: '',
      agreedTips: [],
      target: 0,
      prefill: null,
      own: false,
      seededFor: '',
      ready: false,
      seed: (today) =>
        set((state) => {
          const week = weekBounds(today).start;
          if (state.own || state.seededFor === week) return { ready: true };
          return { earningsEntries: sampleEntries(today), target: SAMPLE_TARGET, settled: false, settledWeek: '', settledOn: '', seededFor: week, ready: true };
        }),
      settleWeek: (week, on) => set({ settled: true, settledWeek: week, settledOn: on }),
      unsettleWeek: () => set({ settled: false, settledWeek: '', settledOn: '' }),
      setTarget: (value) => set({ target: value, own: true }),
      setPrefill: (value) => set({ prefill: value }),
      addEarningEntry: (entry) =>
        set((state) => ({
          own: true,
          ...(weekBounds(entry.date).start === state.settledWeek ? { settled: false, settledWeek: '', settledOn: '' } : {}),
          earningsEntries: [entry, ...state.earningsEntries.filter((item) => item.date !== entry.date)].sort(
            (a, b) => b.date.localeCompare(a.date),
          ),
        })),
      agreeTip: (id) =>
        set((state) =>
          state.agreedTips.includes(id)
            ? state
            : {
                agreedTips: [...state.agreedTips, id],
                communityTips: state.communityTips.map((tip) => (tip.id === id ? { ...tip, likes: tip.likes + 1 } : tip)),
              },
        ),
      addCommunityTip: (tip) =>
        set((state) => ({
          communityTips: [
            {
              ...tip,
              id: `tip-${Date.now()}`,
              createdAt: 'Baru saja',
              likes: 0,
              mine: true,
            },
            ...state.communityTips,
          ],
        })),
    }),
    {
      name: 'ojol-tools-setoran-v4',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        earningsEntries: state.earningsEntries,
        communityTips: state.communityTips,
        settled: state.settled,
        settledOn: state.settledOn,
        settledWeek: state.settledWeek,
        agreedTips: state.agreedTips,
        target: state.target,
        own: state.own,
        seededFor: state.seededFor,
      }),
    },
  ),
);
