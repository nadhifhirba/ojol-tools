import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, Special_Elite } from 'next/font/google';
import { SiteHeader } from '@/components/site-header';
import './globals.css';

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700', '800'],
  variable: '--font-mono-face',
  display: 'swap',
});

const stamp = Special_Elite({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-stamp-face',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ojol Tools | slip setoran mingguan',
  description:
    'Slip setoran mingguan untuk driver ojek online: rekap pendapatan, hitung untung bersih, dan simpan titik tunggu yang ramai.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f2c9d2',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${mono.variable} ${stamp.variable}`}>
      <body>
        <a href="#content" className="skip-link">
          Lewati ke isi
        </a>
        <SiteHeader />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-foot">
          <div className="shell">
            <p>
              Catatan shift disimpan di memori browser dan kembali ke data awal setiap halaman dimuat
              ulang. Untuk arsip mingguan, salin dulu angkanya ke buku setoran.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
