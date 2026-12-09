import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Karla, Special_Elite } from 'next/font/google';
import { StoreHydrator } from '@/components/store-hydrator';
import { SiteHeader } from '@/components/site-header';
import './globals.css';

const text = Karla({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-text-face',
  display: 'swap',
});

const stamp = Special_Elite({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-stamp-face',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Setoran | slip setoran mingguan driver ojol',
  description:
    'Slip setoran mingguan untuk driver ojek online: rekap pendapatan, hitung untung bersih, dan simpan titik tunggu yang ramai.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7c6d0',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${text.variable} ${stamp.variable}`}>
      <body>
        <StoreHydrator />
        <a href="#content" className="skip-link">
          Lewati ke isi
        </a>
        <SiteHeader />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-foot">
          <div className="shell">
            <p>Catatan tersimpan di browser ini. Hapus data situs untuk kembali ke data awal.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
