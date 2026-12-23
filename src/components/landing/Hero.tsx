import { ArrowRight } from 'lucide-react';
import { CopyButton } from '@/components/docs/CodeBlock';
import { SANDBOX_URL } from '@/data/project';
import { appUrl } from '@/utils/appBase';
import { ROUTES } from '@/utils/routes';
import { LinkButton } from './LinkButton';

const PATH = '/gwprocess/v4/api.php';

/** The whole idea in two lines: the host changes, the path does not. */
function BaseUrlChange({ mockUrl }: { mockUrl: string }) {
  return (
    <figure className="mt-9 border-t border-white/25 pt-6 sm:mt-11">
      <figcaption className="text-white/90">
        Change the address in your code. Every path after it stays the same.
      </figcaption>
      <div className="mt-3 grid gap-y-3 font-mono text-[clamp(0.9375rem,2.2vw,1.625rem)] leading-snug md:grid-cols-[auto_auto_1fr] md:gap-y-1">
        <p className="md:contents">
          <del className="block text-white/85 decoration-2 md:col-start-1 md:py-1 md:text-right">{SANDBOX_URL}</del>
          <span className="block text-white/85 md:py-1">{PATH}</span>
        </p>
        <p className="md:contents">
          <ins className="inline-block rounded-md bg-sandbox px-2 py-1 font-semibold text-ink no-underline md:col-start-1 md:self-center md:justify-self-end">
            {mockUrl}
          </ins>
          <span className="block font-semibold md:self-center">{PATH}</span>
        </p>
        <CopyButton
          text={mockUrl + PATH}
          className="-ml-3 justify-self-start font-sans text-white hover:bg-white/12 focus-visible:outline-white md:col-start-3 md:row-start-2 md:ml-3 md:self-center"
        />
      </div>
    </figure>
  );
}

export function Hero({ mockUrl }: { mockUrl: string }) {
  return (
    <section aria-labelledby="hero-heading" className="bg-brand text-white">
      <div className="mx-auto max-w-6xl px-4 pt-9 pb-52 sm:px-6 sm:pt-12">
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-14">
          <h1
            id="hero-heading"
            className="text-[clamp(2.375rem,5vw,3.625rem)] leading-[1.05] font-bold tracking-tight"
          >
            Test SSLCommerz payments on your own machine
          </h1>
          <div>
            <p className="max-w-[34rem] text-lg leading-relaxed text-pretty">
              An open-source stand-in for the SSLCommerz sandbox. It has the same API paths, a payment page, the IPN
              and signed results, and it works when the sandbox is down. No real money moves.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <LinkButton variant="light" href={`${appUrl(ROUTES.home)}#run`}>
                Run it yourself
              </LinkButton>
              <LinkButton variant="outline" href={appUrl(ROUTES.merchant)}>
                Try the demo shop
                <ArrowRight className="size-4" aria-hidden />
              </LinkButton>
            </div>
          </div>
        </div>
        <BaseUrlChange mockUrl={mockUrl} />
      </div>
    </section>
  );
}
