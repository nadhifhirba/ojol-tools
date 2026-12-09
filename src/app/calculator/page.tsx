import type { Metadata } from 'next';
import { CalculatorView } from './calculator-view';

export const metadata: Metadata = {
  title: 'Hitung sisa bawa pulang | Ojol Tools',
  description:
    'Masukkan jumlah trip, ongkir rata-rata, bensin dan sewa, lalu lihat sisa bersih satu shift sebelum berangkat.',
};

export default function CalculatorPage() {
  return <CalculatorView />;
}
