import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Karla, Special_Elite } from 'next/font/google';
import { StoreHydrator } from '@/components/store-hydrator';
import { SheetTabs } from '@/components/sheet-tabs';
import './globals.css';

const text = Karla({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-text-face',
  display: 'swap',
});

const typed = Special_Elite({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-typed-face',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Setoran | slip setoran mingguan driver ojol',
  description:
    'Slip setoran mingguan untuk driver ojek online: catat shift, lihat sisa bawa pulang, hitung sebelum berangkat, dan simpan titik tunggu yang ramai.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7c6d0',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${text.variable} ${typed.variable}`}>
      <body>
        <StoreHydrator />
        <a href="#content" className="skip-link">
          Lewati ke isi slip
        </a>
        <div className="pad">
          <div className="slip">
            <div className="rules" aria-hidden="true">
              {Array.from({ length: 12 }, (_, index) => (
                <span key={index} />
              ))}
            </div>
            <main id="content" tabIndex={-1} className="slip__body">
              {children}
            </main>
          </div>
          <SheetTabs />
        </div>
      </body>
    </html>
  );
}
