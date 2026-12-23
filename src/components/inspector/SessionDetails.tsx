import { ExternalLink, RefreshCw, TimerOff } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/common/Button';
import { CodeBlock } from '@/components/docs/CodeBlock';
import type { InspectedSession, IpnDelivery } from '@/types';
import { formatBDT, formatDateTime } from '@/utils/format';
import { callMock } from '@/utils/mockApi';
import { StatusBadge } from './StatusBadge';

/** Fields as name=value lines, the way the docs show them. */
const toLines = (fields: Record<string, string>) =>
  Object.entries(fields)
    .map(([name, value]) => `${name}=${value}`)
    .join('\n');

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-5">
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

/** One IPN and what the merchant's server made of it. */
export function Delivery({ delivery }: { delivery: IpnDelivery }) {
  return (
    <li className="rounded-lg bg-soft p-4">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className={delivery.ok ? 'font-semibold text-ok' : 'font-semibold text-bad'}>
          {delivery.ok ? 'Delivered' : 'Not delivered'}
          {delivery.httpStatus !== null && ` (HTTP ${delivery.httpStatus})`}
        </span>
        <span className="text-sm text-muted tabular-nums">
          {formatDateTime(delivery.at)}, {delivery.durationMs} ms
        </span>
      </p>
      <p className="mt-1 text-sm break-all text-muted">POST {delivery.url}</p>
      {delivery.error && <p className="mt-2">{delivery.error}</p>}
      {delivery.body && (
        <CodeBlock className="mt-3" title="What your server answered" code={delivery.body} />
      )}
    </li>
  );
}

interface SessionDetailsProps {
  session: InspectedSession;
  onChange: () => void;
}

export function SessionDetails({ session, onChange }: SessionDetailsProps) {
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOpen = session.status === 'PENDING';
  const hasIpnUrl = Boolean(session.request.ipn_url?.trim());

  async function run(action: 'expire' | 'ipn') {
    setBusy(true);
    setError(null);
    try {
      await callMock(`/mock/session/${session.key}/${action}`, {});
      onChange();
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="space-y-5 rounded-xl bg-white p-5 sm:p-6" aria-labelledby="session-title">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="session-title" className="min-w-0 text-xl font-bold break-all">
            {session.request.tran_id}
          </h2>
          <StatusBadge status={session.status} />
        </div>
        <p className="mt-1 text-muted tabular-nums">
          {formatBDT(session.amount)}, created {formatDateTime(session.createdAt)}
        </p>
        <p className="mt-1 text-sm break-all text-muted">Session key: {session.key}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {isOpen && (
            <>
              <a
                href={`${session.baseUrl}/EasyCheckOut/${encodeURIComponent(session.storeId)}${session.key}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white transition hover:brightness-90"
              >
                <ExternalLink className="size-4" aria-hidden />
                Open payment page
              </a>
              <Button variant="soft" className="min-h-11 px-4 text-sm" disabled={isBusy} onClick={() => run('expire')}>
                <TimerOff className="size-4" aria-hidden />
                Expire now
              </Button>
            </>
          )}
          {!isOpen && hasIpnUrl && (
            <Button variant="soft" className="min-h-11 px-4 text-sm" disabled={isBusy} onClick={() => run('ipn')}>
              <RefreshCw className="size-4" aria-hidden />
              Send IPN again
            </Button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-3 text-bad">
            {error}
          </p>
        )}
      </header>

      {session.warnings.length > 0 && (
        <Block title="Warnings">
          <ul className="list-disc space-y-1 pl-5">
            {session.warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </Block>
      )}

      <Block title="IPN">
        {session.ipn.length > 0 ? (
          <ul className="space-y-3">
            {session.ipn.map((delivery) => (
              <Delivery key={delivery.at} delivery={delivery} />
            ))}
          </ul>
        ) : (
          <p className="text-muted">
            {hasIpnUrl
              ? 'Sent when the payment ends.'
              : 'The request had no ipn_url, so no IPN is sent for this payment.'}
          </p>
        )}
      </Block>

      {session.refunds.length > 0 && (
        <Block title="Refunds">
          <ul className="space-y-2">
            {session.refunds.map((refund) => (
              <li key={refund.refId} className="flex flex-wrap justify-between gap-x-4 tabular-nums">
                <span>
                  {formatBDT(refund.amount)}
                  {refund.remarks && `, ${refund.remarks}`}
                </span>
                <span className="text-sm text-muted">{refund.refId}</span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {session.result && (
        <Block title="Result">
          <CodeBlock title="Sent to the IPN and return URLs" code={toLines(session.result)} />
        </Block>
      )}

      <Block title="Request">
        <CodeBlock title="Fields you sent to api.php, without store_passwd" code={toLines(session.request)} />
      </Block>

      {session.calls.length > 0 && (
        <Block title="API calls">
          <div className="space-y-2">
            {session.calls.map((call, index) => (
              <details key={`${call.at}-${index}`} className="rounded-lg bg-soft">
                <summary className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 px-4 py-2">
                  <span className="font-semibold">{call.api}</span>
                  <span className="text-sm text-muted tabular-nums">{formatDateTime(call.at)}</span>
                </summary>
                <CodeBlock title="Answer" code={JSON.stringify(call.response, null, 2)} />
              </details>
            ))}
          </div>
        </Block>
      )}
    </article>
  );
}
