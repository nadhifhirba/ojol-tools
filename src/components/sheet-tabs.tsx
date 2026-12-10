'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const SHEETS = [
  { href: '/', label: 'Slip' },
  { href: '/calculator', label: 'Hitung' },
  { href: '/routes', label: 'Titik' },
  { href: '/community', label: 'Catatan' },
];

export function SheetTabs() {
  const pathname = usePathname();

  return (
    <div className="rail">
      <nav className="tabs" aria-label="Lembar slip">
        {SHEETS.map((sheet) => (
          <Link
            key={sheet.href}
            href={sheet.href}
            className="tab"
            aria-current={pathname === sheet.href ? 'page' : undefined}
          >
            {sheet.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
