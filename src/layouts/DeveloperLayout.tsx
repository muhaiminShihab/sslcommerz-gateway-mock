import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/utils/routes';

const LINKS = [
  { to: ROUTES.docs, label: 'API docs' },
  { to: ROUTES.inspector, label: 'Inspector' },
  { to: ROUTES.merchant, label: 'Demo shop' },
];

/** Shell for the pages developers use. Customers never see these. */
export function DeveloperLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="z-30 bg-ink text-white sm:sticky sm:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-3 sm:h-14 sm:flex-nowrap sm:px-6">
          <Link
            to={ROUTES.home}
            aria-label="SSLCommerz Gateway Mock, home"
            className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-sandbox"
          >
            <GatewayLogo inverted />
          </Link>
          <nav aria-label="Developer pages" className="-mx-3 flex sm:mx-0">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors hover:bg-white/12 focus-visible:outline-sandbox sm:px-4',
                    isActive ? 'text-sandbox' : 'text-white',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
