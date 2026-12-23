import { useEffect } from 'react';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { Hero } from '@/components/landing/Hero';
import { InspectorBand, Limits, Methods, RunIt, TestCases } from '@/components/landing/LandingSections';
import { PaymentTrace } from '@/components/landing/PaymentTrace';
import { REPO_URL } from '@/data/project';
import { useMockInfo } from '@/hooks/useMockInfo';
import { usePageTitle } from '@/hooks/usePageTitle';
import { appUrl } from '@/utils/appBase';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/utils/routes';

/** The full path is needed because of <base> in index.html. */
const section = (id: string) => `${appUrl(ROUTES.home)}#${id}`;

const SECTION_LINKS = [
  { href: section('how-it-works'), label: 'How it works' },
  { href: section('test-cases'), label: 'What you can test' },
  { href: section('run'), label: 'Run it' },
];

const PAGE_LINKS = [
  { href: appUrl(ROUTES.docs), label: 'API docs' },
  ...(REPO_URL ? [{ href: REPO_URL, label: 'GitHub' }] : []),
];

const FOOTER_LINKS = [
  { href: appUrl(ROUTES.merchant), label: 'Demo shop' },
  { href: appUrl(ROUTES.inspector), label: 'Inspector' },
  ...PAGE_LINKS,
];

const NAV_LINK =
  'inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-white transition-colors duration-150 hover:bg-white/12 focus-visible:outline-white';

function Header() {
  return (
    <header className="sticky top-0 z-30 bg-brand text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href={appUrl(ROUTES.home)}
          aria-label="SSLCommerz Gateway Mock, home"
          className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-white"
        >
          <GatewayLogo inverted />
        </a>
        <nav aria-label="Main" className="-mr-3 flex text-sm">
          {SECTION_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={cn(NAV_LINK, 'hidden md:inline-flex')}>
              {link.label}
            </a>
          ))}
          {PAGE_LINKS.map((link) => (
            <a key={link.href} href={link.href} className={NAV_LINK}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-brand text-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <GatewayLogo inverted />
          <nav aria-label="Footer" className="-mx-3 flex flex-wrap">
            {FOOTER_LINKS.map((link) => (
              <a key={link.href} href={link.href} className={NAV_LINK}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-5 border-t border-white/25 pt-5">
          <p className="max-w-3xl text-sm text-pretty text-white/90">
            An independent project, not affiliated with or approved by SSLCommerz. Bank, card and wallet logos are
            trademarks of their owners and appear only to make tests recognisable.
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Explains the mock to someone who has never seen it. */
export default function LandingPage() {
  usePageTitle('Test SSLCommerz payments locally');
  const { baseUrl } = useMockInfo().info;

  // The page loads after the browser has looked for the #section, so it is found again here.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <Header />
      <main>
        <Hero mockUrl={baseUrl} />
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="mx-auto -mt-44 max-w-6xl scroll-mt-18 px-4 sm:px-6"
        >
          <PaymentTrace />
        </section>
        <TestCases />
        <InspectorBand />
        <Methods />
        <RunIt mockUrl={baseUrl} />
        <Limits />
      </main>
      <Footer />
    </>
  );
}
