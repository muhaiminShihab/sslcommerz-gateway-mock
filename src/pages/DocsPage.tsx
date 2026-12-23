import { ChevronDown } from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';
import { DocsProvider, useDocs } from '@/components/docs/DocsContext';
import { Note, SectionLink } from '@/components/docs/parts';
import { Differences, Headless, Popup } from '@/components/docs/sections/ExtraSections';
import { QueryTransaction, Refunds, Validate } from '@/components/docs/sections/LookupSections';
import { Ipn, ReturnUrls, Signature } from '@/components/docs/sections/ResultSections';
import { CreateSession, PaymentPage } from '@/components/docs/sections/SessionSections';
import { Connect, Credentials, QuickStart, RunAndHost } from '@/components/docs/sections/StartSections';
import { usePageTitle } from '@/hooks/usePageTitle';
import { DeveloperLayout } from '@/layouts/DeveloperLayout';
import { appUrl } from '@/utils/appBase';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/utils/routes';

interface DocsGroup {
  title: string;
  sections: { id: string; label: string; Content: ComponentType }[];
}

const GROUPS: DocsGroup[] = [
  {
    title: 'Start',
    sections: [
      { id: 'quick-start', label: 'Quick start', Content: QuickStart },
      { id: 'connect', label: 'Connect your code', Content: Connect },
      { id: 'credentials', label: 'Store credentials', Content: Credentials },
    ],
  },
  {
    title: 'Take a payment',
    sections: [
      { id: 'create-session', label: 'Create a session', Content: CreateSession },
      { id: 'payment-page', label: 'Payment page', Content: PaymentPage },
      { id: 'ipn', label: 'IPN', Content: Ipn },
      { id: 'return-urls', label: 'Return URLs', Content: ReturnUrls },
      { id: 'signature', label: 'Signature', Content: Signature },
      { id: 'popup', label: 'EasyCheckout popup', Content: Popup },
    ],
  },
  {
    title: 'After the payment',
    sections: [
      { id: 'validate', label: 'Validate', Content: Validate },
      { id: 'query', label: 'Look up', Content: QueryTransaction },
      { id: 'refund', label: 'Refund', Content: Refunds },
    ],
  },
  {
    title: 'The mock',
    sections: [
      { id: 'automated-tests', label: 'Automated tests', Content: Headless },
      { id: 'hosting', label: 'Run it or host it', Content: RunAndHost },
      { id: 'differences', label: 'Differences', Content: Differences },
    ],
  },
];

const SECTIONS = GROUPS.flatMap((group) => group.sections);

/** The section under the top bar, for the side menu. */
function useCurrentSection(): string {
  const [current, setCurrent] = useState(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent(entered.target.id);
      },
      { rootMargin: '-20% 0px -75% 0px' },
    );
    for (const { id } of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return current;
}

function SectionMenu({ current, onChoose }: { current: string; onChoose?: () => void }) {
  return GROUPS.map((group) => (
    <div key={group.title} className="mb-5">
      <p className="px-3 text-sm font-semibold">{group.title}</p>
      <ul className="mt-1">
        {group.sections.map((section) => (
          <li key={section.id}>
            <a
              href={`${appUrl(ROUTES.docs)}#${section.id}`}
              aria-current={current === section.id ? 'location' : undefined}
              onClick={onChoose}
              className={cn(
                'flex min-h-11 items-center rounded-lg px-3 transition-colors duration-150 lg:min-h-9',
                current === section.id ? 'bg-white font-semibold text-brand' : 'text-muted hover:bg-white hover:text-ink',
              )}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ));
}

/** Shown when the pages are served without the server behind them. */
function MissingApiNote() {
  const { api, info } = useDocs();
  if (api !== 'missing') return null;
  return (
    <div role="status" className="mt-4">
      <Note>
        The mock API is not running at this address, so the "Try it" forms below do not work here. The examples use{' '}
        {info.baseUrl}, where the mock answers once you <SectionLink to="hosting">run it yourself</SectionLink>.
      </Note>
    </div>
  );
}

export default function DocsPage() {
  const current = useCurrentSection();
  const [isMenuOpen, setMenuOpen] = useState(false);
  usePageTitle('API documentation');

  // The page loads after the browser has looked for the #section, so it is found again here.
  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <DeveloperLayout>
      <DocsProvider>
        <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8 lg:grid lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-8">
          <nav
            aria-label="Documentation sections"
            className="hidden lg:sticky lg:top-14 lg:block lg:max-h-[calc(100dvh-3.5rem)] lg:self-start lg:overflow-y-auto lg:py-2"
          >
            <SectionMenu current={current} />
          </nav>

          <div className="min-w-0">
            <h1 className="text-3xl font-bold">SSLCommerz mock API</h1>
            <p className="mt-1 max-w-2xl text-muted">
              A stand-in for the SSLCommerz v4 sandbox. Every "Try it" form on this page sends a real request to this
              server.
            </p>
            <MissingApiNote />

            <details
              open={isMenuOpen}
              onToggle={(event) => setMenuOpen(event.currentTarget.open)}
              className="group mt-4 rounded-xl bg-canvas ring-1 ring-line lg:hidden"
            >
              <summary className="flex min-h-12 list-none items-center justify-between px-4 font-semibold">
                On this page
                <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="px-1 pb-1">
                <SectionMenu current={current} onChoose={() => setMenuOpen(false)} />
              </div>
            </details>

            <div className="mt-5 space-y-5">
              {SECTIONS.map(({ id, Content }) => (
                <Content key={id} />
              ))}
            </div>
          </div>
        </div>
      </DocsProvider>
    </DeveloperLayout>
  );
}
