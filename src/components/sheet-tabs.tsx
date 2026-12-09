'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SHEETS = [
  { href: '/', label: 'Setoran', no: '1' },
  { href: '/calculator', label: 'Hitung', no: '2' },
  { href: '/routes', label: 'Rute', no: '3' },
  { href: '/community', label: 'Catatan', no: '4' },
];

export function SheetTabs() {
  const pathname = usePathname();

  return (
    <nav className="tabs" aria-label="Lembar slip">
      {SHEETS.map((sheet) => {
        const current = pathname === sheet.href;
        return (
          <Link
            key={sheet.href}
            href={sheet.href}
            className="tab"
            aria-current={current ? 'page' : undefined}
          >
            <span className="tab__no" aria-hidden="true">
              {sheet.no}
            </span>
            <span className="tab__label">{sheet.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
