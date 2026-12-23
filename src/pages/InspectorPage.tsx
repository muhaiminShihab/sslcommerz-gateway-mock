import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { SessionDetails } from '@/components/inspector/SessionDetails';
import { StatusBadge } from '@/components/inspector/StatusBadge';
import { usePageTitle } from '@/hooks/usePageTitle';
import { DeveloperLayout } from '@/layouts/DeveloperLayout';
import type { InspectedSession, StoreLogin } from '@/types';
import { cn } from '@/utils/cn';
import { formatBDT, formatDateTime } from '@/utils/format';
import { callMock, fetchMockInfo } from '@/utils/mockApi';
import { ROUTES } from '@/utils/routes';

const REFRESH_MS = 3000;

const fetchSessions = (login: StoreLogin) =>
  callMock<{ sessions: InspectedSession[] }>('/mock/sessions', {
    store_id: login.id,
    store_passwd: login.password,
  });

/** What the mock received and sent, for the developer connecting a website. */
export default function InspectorPage() {
  usePageTitle('Inspector');
  const [form, setForm] = useState<StoreLogin>({ id: '', password: '' });
  const [login, setLogin] = useState<StoreLogin | null>(null);
  const [sessions, setSessions] = useState<InspectedSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // Starts with the demo store, unless the server accepts only its owner's stores.
  useEffect(() => {
    fetchMockInfo().then(
      ({ demoStore }) => {
        if (!demoStore) return;
        setForm(demoStore);
        setLogin(demoStore);
      },
      (reason: Error) => setError(reason.message),
    );
  }, []);

  const refresh = useCallback(async () => {
    if (!login) return;
    try {
      const answer = await fetchSessions(login);
      setSessions(answer.sessions);
      setError(null);
    } catch (reason) {
      setSessions(null);
      setError((reason as Error).message);
    }
  }, [login]);

  // Payments happen in other tabs and on other servers, so the list keeps itself current.
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const selected = sessions?.find((session) => session.key === selectedKey) ?? sessions?.[0];

  function openStore(event: FormEvent) {
    event.preventDefault();
    setSelectedKey(null);
    setSessions(null);
    setLogin({ ...form });
  }

  return (
    <DeveloperLayout>
      <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
        <h1 className="text-3xl font-bold">Inspector</h1>
        <p className="mt-1 text-muted">See what your site sent to the mock and what it got back.</p>

        <form onSubmit={openStore} className="mt-5 grid gap-3 rounded-xl bg-white p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="store-id" className="mb-1 block text-sm font-semibold">
              Store ID
            </label>
            <input
              id="store-id"
              value={form.id}
              onChange={(event) => setForm({ ...form, id: event.target.value })}
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-lg bg-white px-3 ring-1 ring-control"
            />
          </div>
          <div>
            <label htmlFor="store-password" className="mb-1 block text-sm font-semibold">
              Sandbox store password
            </label>
            {/* Plain text on purpose: a test value, and browsers should not offer to save it. */}
            <input
              id="store-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-lg bg-white px-3 ring-1 ring-control"
            />
          </div>
          <Button type="submit" className="min-h-12">
            Show payments
          </Button>
        </form>

        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-bad-soft px-5 py-3.5 text-bad">
            {error}
          </p>
        )}

        {sessions?.length === 0 && (
          <div className="mt-5 rounded-xl bg-white p-6 text-center sm:p-10">
            <h2 className="text-xl font-semibold">No payments from this store yet</h2>
            <p className="mt-1 text-muted">
              Send a request to api.php from your site, or{' '}
              <Link
                to={{ pathname: ROUTES.docs, hash: '#create-session' }}
                className="font-semibold text-brand underline underline-offset-4"
              >
                create one from the docs
              </Link>
              . It appears here within a few seconds.
            </p>
          </div>
        )}

        {sessions && selected && (
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
            <nav
              aria-label="Payments"
              className="max-h-80 overflow-y-auto rounded-xl bg-white p-2 lg:sticky lg:top-19 lg:max-h-[calc(100dvh-6rem)]"
            >
              <ul>
                {sessions.map((session) => (
                  <li key={session.key}>
                    <button
                      type="button"
                      aria-current={session.key === selected.key}
                      onClick={() => setSelectedKey(session.key)}
                      className={cn(
                        'w-full rounded-lg px-3 py-2.5 text-left transition-colors duration-150 focus-visible:-outline-offset-2',
                        session.key === selected.key ? 'bg-brand-soft' : 'hover:bg-soft',
                      )}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="min-w-0 truncate font-semibold">{session.request.tran_id}</span>
                        <StatusBadge status={session.status} />
                      </span>
                      <span className="mt-0.5 flex justify-between gap-3 text-sm text-muted tabular-nums">
                        <span>{formatBDT(session.amount)}</span>
                        <span>{formatDateTime(session.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <SessionDetails key={selected.key} session={selected} onChange={() => void refresh()} />
          </div>
        )}
      </div>
    </DeveloperLayout>
  );
}
