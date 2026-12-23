import { ArrowRight, Download } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { MethodMark } from '@/components/common/MethodMark';
import { CodeBlock } from '@/components/docs/CodeBlock';
import { LanguageTabs } from '@/components/docs/CodeTabs';
import type { LanguageId } from '@/components/docs/DocsContext';
import { Code } from '@/components/docs/parts';
import { Delivery } from '@/components/inspector/SessionDetails';
import { StatusBadge } from '@/components/inspector/StatusBadge';
import { BANKS } from '@/data/banks';
import { CARD_BRANDS } from '@/data/cardBrands';
import { connectSamples, headlessSample } from '@/data/docsExamples';
import { EMI_PLANS } from '@/data/emiPlans';
import { LIMITS, SAMPLE_DELIVERIES, TEST_CASES } from '@/data/landing';
import { MOBILE_PROVIDERS } from '@/data/paymentMethods';
import { LOCAL_URL, REPO_URL } from '@/data/project';
import { appUrl } from '@/utils/appBase';
import { cn } from '@/utils/cn';
import { ROUTES } from '@/utils/routes';
import { LinkButton } from './LinkButton';

const TEXT_LINK = 'font-semibold text-brand underline underline-offset-4';

interface BandProps {
  id: string;
  className?: string;
  children: ReactNode;
}

function Band({ id, className, children }: BandProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn('scroll-mt-14', className)}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">{children}</div>
    </section>
  );
}

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={`${id}-heading`} className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl sm:leading-[1.15]">
      {children}
    </h2>
  );
}

export function TestCases() {
  return (
    <Band id="test-cases">
      <div className="grid gap-8 lg:grid-cols-[4fr_8fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Heading id="test-cases">Make payment problems happen on purpose</Heading>
          <p className="mt-3 max-w-prose text-lg text-pretty text-muted">
            Each of these takes one setting or one request. The values shown are what your site receives.
          </p>
        </div>
        <ul className="min-w-0">
          {TEST_CASES.map((item) => (
            <li
              key={item.title}
              className="grid gap-3 border-t border-control/50 py-5 last:border-b sm:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] sm:gap-8"
            >
              <div>
                <h3 className="text-lg leading-snug font-semibold">{item.title}</h3>
                <p className="mt-1 text-muted">{item.how}</p>
              </div>
              <pre className="self-start rounded-lg bg-white px-3.5 py-2.5 font-mono text-[13px] leading-6 whitespace-pre-wrap">
                {item.result}
              </pre>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}

export function InspectorBand() {
  return (
    <Band id="inspector" className="bg-ink text-white">
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
        <div>
          <Heading id="inspector">See why an IPN did not arrive</Heading>
          <p className="mt-3 max-w-prose text-lg text-pretty text-white/85">
            The Inspector lists every request, IPN and API call of your store. When your site refuses an IPN, it shows
            the answer and says what to check. Fix the route, then send the same IPN again.
          </p>
          <LinkButton variant="light" className="mt-6 focus-visible:outline-sandbox" href={appUrl(ROUTES.inspector)}>
            Open the Inspector
            <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        </div>
        <figure className="min-w-0 rounded-xl bg-white p-4 text-ink sm:p-6">
          <figcaption className="mb-4 flex flex-wrap items-center gap-3">
            <span className="text-xl font-bold">ORDER-1001</span>
            <StatusBadge status="VALID" />
            <span className="text-sm text-muted sm:ml-auto">Example</span>
          </figcaption>
          <ul className="space-y-3">
            {SAMPLE_DELIVERIES.map((delivery) => (
              <Delivery key={delivery.at} delivery={delivery} />
            ))}
          </ul>
        </figure>
      </div>
    </Band>
  );
}

function MethodRow({ label, items }: { label: string; items: { id: string; name: string }[] }) {
  return (
    <div className="grid gap-3 border-t border-line py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
      <h3 className="text-lg font-semibold sm:pt-2">{label}</h3>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="flex min-h-11 min-w-0 items-center gap-3 leading-tight">
            <span className="flex w-11 shrink-0 justify-center">
              <MethodMark methodId={item.id} />
            </span>
            {item.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Methods() {
  return (
    <Band id="methods" className="bg-white">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="max-w-2xl">
          <Heading id="methods">A payment page with the methods your customers use</Heading>
          <p className="mt-3 text-lg text-pretty text-muted">
            Every form has a button that fills in demo values, so nobody types a real card or wallet number.
          </p>
        </div>
        <LinkButton variant="brand" href={appUrl(ROUTES.merchant)}>
          Pay in the demo shop
          <ArrowRight className="size-4" aria-hidden />
        </LinkButton>
      </div>
      <MethodRow label="Mobile banking" items={MOBILE_PROVIDERS} />
      <MethodRow label="Cards" items={CARD_BRANDS} />
      <MethodRow label="Net banking" items={BANKS} />
      <div className="grid gap-3 border-y border-line py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
        <h3 className="text-lg font-semibold">EMI</h3>
        <p className="leading-7">
          {EMI_PLANS.map((plan) => plan.months).join(', ').replace(/, (\d+)$/, ' and $1')} months
        </p>
      </div>
    </Band>
  );
}

function RunStep({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-4 border-t border-control/50 py-8 lg:grid-cols-[4fr_8fr] lg:gap-14">
      <div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <div className="mt-1.5 max-w-prose space-y-3 text-muted">{text}</div>
      </div>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

const START_COMMANDS = [
  ...(REPO_URL ? [`git clone ${REPO_URL}.git`, `cd ${REPO_URL.split('/').pop()}`] : []),
  'npm install',
  'npm run build',
  'npm start',
].join('\n');

export function RunIt({ mockUrl }: { mockUrl: string }) {
  const [language, setLanguage] = useState<LanguageId>('laravel');

  return (
    <Band id="run">
      <Heading id="run">Run it and connect your code</Heading>
      <ol className="mt-8">
        <RunStep
          title="1. Start the mock"
          text={
            <p>
              You need Node.js 22.22 or newer. There is no database to set up. The mock then answers at{' '}
              <Code>{LOCAL_URL}</Code>.
            </p>
          }
        >
          <CodeBlock title="Terminal" code={START_COMMANDS} />
        </RunStep>
        <RunStep
          title="2. Change the base URL"
          text={
            <>
              <p>
                SSLCommerz's own libraries have the sandbox address written into them. These changes make it a setting you
                can remove later.
              </p>
              <p>Keep your sandbox store ID and password. Any pair works.</p>
            </>
          }
        >
          <LanguageTabs
            label="Library"
            samples={connectSamples(mockUrl)}
            language={language}
            setLanguage={setLanguage}
          />
        </RunStep>
        <RunStep
          title="3. Add it to your test suite"
          text={
            <>
              <p>One request finishes a payment without a browser, so an automated test can cover the IPN too.</p>
              <p>
                <a
                  href={appUrl('/sslcommerz-mock.postman_collection.json')}
                  download
                  className={cn(TEXT_LINK, 'inline-flex min-h-11 items-center gap-2')}
                >
                  <Download className="size-4" aria-hidden />
                  Postman collection
                </a>
              </p>
            </>
          }
        >
          <CodeBlock title="Terminal" code={headlessSample(mockUrl)} />
        </RunStep>
      </ol>
      <p className="border-t border-control/50 pt-6 text-lg">
        Every field, answer and setting is in the{' '}
        <a href={appUrl(ROUTES.docs)} className={TEXT_LINK}>
          API docs
        </a>
        , with forms that send real requests to the mock.
      </p>
    </Band>
  );
}

export function Limits() {
  return (
    <Band id="limits" className="bg-hold-soft">
      <Heading id="limits">Know its limits</Heading>
      <ul className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {LIMITS.map((item) => (
          <li key={item.title} className="border-t-2 border-ink pt-3">
            <h3 className="text-lg leading-snug font-semibold">{item.title}</h3>
            <p className="mt-1.5 text-pretty">{item.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <a href={`${appUrl(ROUTES.docs)}#differences`} className={cn(TEXT_LINK, 'inline-flex min-h-11 items-center')}>
          How close it is to the real sandbox
        </a>
      </p>
    </Band>
  );
}
