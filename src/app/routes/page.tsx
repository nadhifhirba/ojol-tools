import type { Metadata } from 'next';
import { RoutesView } from './routes-view';

export const metadata: Metadata = {
  title: 'Titik tunggu dan jam ramai | Setoran',
  description:
    'Enam titik tunggu di Jakarta beserta jam ramainya, plus tiga titik yang paling cepat memutar order.',
};

export default function RoutesPage() {
  return <RoutesView />;
}
