import type { Metadata } from 'next';
import { RoutesView } from './routes-view';

export const metadata: Metadata = {
  title: 'Titik tunggu dan jalur ramai | Ojol Tools',
  description:
    'Enam titik tunggu di Jakarta beserta jam ramainya, plus tiga jalur yang paling cepat memutar order.',
};

export default function RoutesPage() {
  return <RoutesView />;
}
