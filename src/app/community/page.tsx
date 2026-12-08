import type { Metadata } from 'next';
import { CommunityView } from './community-view';

export const metadata: Metadata = {
  title: 'Catatan driver | Ojol Tools',
  description:
    'Papan catatan dari driver ojek online di Jakarta: tips jam ramai, titik tunggu, dan cara jaga rating.',
};

export default function CommunityPage() {
  return <CommunityView />;
}
