import { ChevronDown, Plus, RotateCcw, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/common/Button';
import { BANKS } from '@/data/banks';
import { FAILURE_REASONS } from '@/data/failureReasons';
import { ORDER_TEMPLATES } from '@/data/orders';
import { MOBILE_PROVIDERS } from '@/data/paymentMethods';
import { DELAY_OPTIONS, OUTCOME_OPTIONS } from '@/data/sandbox';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { usePayment } from '@/hooks/usePayment';
import { useSandbox } from '@/hooks/useSandbox';
import { appUrl } from '@/utils/appBase';
import { formatBDT } from '@/utils/format';
import { bankPath, categoryPath, mobilePath, ROUTES } from '@/utils/routes';
import { OutcomePicker } from './OutcomePicker';

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}

function SelectField({ label, value, onChange, children }: SelectFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-12 w-full appearance-none rounded-lg bg-soft pr-10 pl-4 font-medium transition-colors duration-150 hover:bg-soft-deep"
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>
    </div>
  );
}

const STATUS_LABELS: Record<string, string> = Object.fromEntries(
  OUTCOME_OPTIONS.map((option) => [option.value, option.label]),
);

export function SandboxPanel() {
  const navigate = useNavigate();
  const { settings, updateSettings, setPanelOpen } = useSandbox();
  const { order, transaction, history, session, startPayment, startNewOrder } = usePayment();
  const { allows, categories } = useCheckoutOptions();

  /** On small screens the panel covers the page, so it closes after an action. */
  function closeIfCovering() {
    if (!window.matchMedia('(min-width: 64rem)').matches) setPanelOpen(false);
  }

  function openMethod(path: string) {
    if (!path) return;
    if (transaction?.status !== 'initiated') startPayment(path);
    navigate(path);
    closeIfCovering();
  }

  return (
    <aside
      id="sandbox-panel"
      aria-label="Test controls"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setPanelOpen(false);
      }}
      className="fixed top-13 right-0 bottom-0 z-20 w-full max-w-84 animate-slide-in overflow-y-auto border-l border-line bg-white"
    >
      <div className="flex items-center justify-between py-2 pr-2 pl-5">
        <h2 className="text-lg font-semibold">Test controls</h2>
        <button
          type="button"
          aria-label="Close test controls"
          onClick={() => setPanelOpen(false)}
          className="flex size-11 items-center justify-center rounded-lg text-muted hover:bg-canvas"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <div className="space-y-5 px-5 pb-8">
        <OutcomePicker legend="Next payment result" />

        {settings.outcome === 'failed' && (
          <SelectField
            label="Failure reason"
            value={settings.failureReasonId}
            onChange={(failureReasonId) => updateSettings({ failureReasonId })}
          >
            <option value="auto">Pick one that fits</option>
            {FAILURE_REASONS.map((reason) => (
              <option key={reason.id} value={reason.id}>
                {reason.title}
              </option>
            ))}
          </SelectField>
        )}

        <SelectField
          label="Processing delay"
          value={String(settings.delayMs)}
          onChange={(delay) => updateSettings({ delayMs: Number(delay) })}
        >
          {DELAY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>

        <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={settings.requireVerification}
            onChange={(event) => updateSettings({ requireVerification: event.target.checked })}
            className="size-5 accent-ink"
          />
          Ask for an OTP on card payments
        </label>

        {session && (
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={settings.isRisky}
              onChange={(event) => updateSettings({ isRisky: event.target.checked })}
              className="size-5 accent-ink"
            />
            Mark a successful payment as risky
          </label>
        )}

        <div className="space-y-5 border-t border-line pt-5">
          <SelectField label="Go to payment method" value="" onChange={openMethod}>
            <option value="">Choose a method</option>
            {categories.includes('card') && <option value={categoryPath('card')}>Cards</option>}
            {categories.includes('emi') && <option value={categoryPath('emi')}>EMI</option>}
            <optgroup label="Mobile banking">
              {MOBILE_PROVIDERS.filter((provider) => allows(provider.id)).map((provider) => (
                <option key={provider.id} value={mobilePath(provider.id)}>
                  {provider.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Net banking">
              {BANKS.filter((bank) => allows(bank.id)).map((bank) => (
                <option key={bank.id} value={bankPath(bank.id)}>
                  {bank.name}
                </option>
              ))}
            </optgroup>
          </SelectField>

          {!session && (
            <>
              <SelectField
                label="Sample order"
                value={order.templateId}
                onChange={(templateId) => {
                  startNewOrder(templateId);
                  closeIfCovering();
                }}
              >
                {ORDER_TEMPLATES.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.productName}
                  </option>
                ))}
              </SelectField>

              <div className="grid gap-2">
                <Button
                  variant="soft"
                  className="min-h-11 text-sm"
                  disabled={!transaction}
                  onClick={() => {
                    startPayment();
                    navigate(ROUTES.gateway);
                    closeIfCovering();
                  }}
                >
                  <RotateCcw className="size-4" aria-hidden />
                  Reset transaction
                </Button>
                <Button
                  variant="soft"
                  className="min-h-11 text-sm"
                  onClick={() => {
                    startNewOrder();
                    closeIfCovering();
                  }}
                >
                  <Plus className="size-4" aria-hidden />
                  Start new payment
                </Button>
              </div>
            </>
          )}
        </div>

        {session ? (
          <section className="border-t border-line pt-5 text-sm" aria-labelledby="session-heading">
            <h3 id="session-heading" className="font-semibold">
              API payment from {session.storeId}
            </h3>
            <p className="mt-1 break-all text-muted">Session key: {session.key}</p>
            <p className="mt-3">
              <a
                href={appUrl(ROUTES.inspector)}
                target={window.self === window.top ? undefined : '_blank'}
                rel="noreferrer"
                className="font-semibold text-brand underline underline-offset-4"
              >
                See its requests and IPN in the Inspector
              </a>
            </p>
          </section>
        ) : (
          <section className="border-t border-line pt-5" aria-labelledby="history-heading">
            <h3 id="history-heading" className="text-sm font-semibold">
              Recent attempts
            </h3>
            {history.length === 0 ? (
              <p className="mt-1 text-sm text-muted">Finished payments will be listed here.</p>
            ) : (
              <ul className="mt-1 divide-y divide-line text-sm">
                {history.map((item) => (
                  <li key={item.id} className="py-2">
                    <p className="flex justify-between gap-3 font-medium">
                      {item.method?.label ?? 'No method chosen'}
                      <span className="tabular-nums">{formatBDT(item.amount)}</span>
                    </p>
                    <p className="flex justify-between gap-3 text-muted">
                      <span className="min-w-0 truncate tabular-nums">{item.id}</span>
                      <span>{STATUS_LABELS[item.status]}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </aside>
  );
}
