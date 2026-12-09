'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Setoran' },
  { href: '/calculator', label: 'Hitung' },
  { href: '/routes', label: 'Rute' },
  { href: '/community', label: 'Catatan' },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-head">
      <div className="shell site-head__inner">
        <Link href="/" className="wordmark" aria-label="Setoran Ojol Tools, ke slip">
          Setoran
          <span className="wordmark__sub">Ojol Tools</span>
        </Link>
        <nav className="site-nav" aria-label="Halaman">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
