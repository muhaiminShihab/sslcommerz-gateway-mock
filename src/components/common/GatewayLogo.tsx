import { LockKeyhole } from 'lucide-react';

/** Text wordmark for the mock. It is not the official SSLCommerz logo. */
export function GatewayLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${inverted ? 'text-white' : 'text-brand'}`}>
      <span
        className={`flex size-7 items-center justify-center rounded-full ${inverted ? 'bg-white text-brand' : 'bg-brand text-white'}`}
      >
        <LockKeyhole className="size-4" strokeWidth={2.5} aria-hidden />
      </span>
      <span className="text-lg leading-none font-bold tracking-tight">SSLCOMMERZ</span>
      <span
        className={`rounded-sm px-2 py-1 text-xs leading-none font-semibold ${inverted ? 'bg-black/30' : 'bg-brand-soft'}`}
      >
        Mock
      </span>
    </span>
  );
}
