import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/common/Button';
import { EMI_BANKS } from '@/data/emiPlans';
import { useCardCheckout } from '@/hooks/useCardCheckout';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { useActiveTransaction } from '@/hooks/usePayment';
import type { CardBrandId } from '@/types';
import { getPlansForBank, quoteEmi } from '@/utils/emi';
import { formatBDT, formatRate } from '@/utils/format';
import { CardForm } from './CardForm';

/** Installments are offered on credit cards from these networks only. */
const EMI_CARD_BRANDS: CardBrandId[] = ['visa', 'mastercard', 'amex'];

export function EmiPanel() {
  const { amount } = useActiveTransaction();
  const checkout = useCardCheckout();
  const { allows, emi } = useCheckoutOptions();
  const [bankId, setBankId] = useState(EMI_BANKS[0].id);
  const [planId, setPlanId] = useState<string | null>(null);
  const [isPlanConfirmed, setPlanConfirmed] = useState(false);
  const [showError, setShowError] = useState(false);

  const bank = EMI_BANKS.find((item) => item.id === bankId) ?? EMI_BANKS[0];
  const plans = getPlansForBank(bank, emi);
  const plan = plans.find((item) => item.id === planId);
  const quote = plan && quoteEmi(amount, plan);

  if (quote && isPlanConfirmed) {
    return (
      <>
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-soft p-2 pl-5">
          <p>
            <span className="block text-sm text-muted">
              {bank.name}, {quote.months} months
            </span>
            <span className="font-semibold tabular-nums">{formatBDT(quote.monthly)} per month</span>
          </p>
          <Button variant="quiet" onClick={() => setPlanConfirmed(false)}>
            Change plan
          </Button>
        </div>
        <CardForm
          acceptedBrands={EMI_CARD_BRANDS.filter(allows)}
          submitLabel={`Pay ${formatBDT(amount)} by EMI`}
          onSubmit={({ brand, lastFour }) =>
            checkout({
              category: 'emi',
              methodId: brand.id,
              label: `${brand.name} EMI`,
              detail: `•••• ${lastFour}`,
              emi: { ...quote, bankName: bank.name },
            })
          }
        />
      </>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setShowError(!plan);
        setPlanConfirmed(Boolean(plan));
      }}
    >
      <label htmlFor="emi-bank" className="mb-1.5 block text-sm font-semibold">
        Card issuing bank
      </label>
      <div className="relative">
        <select
          id="emi-bank"
          value={bankId}
          onChange={(event) => {
            setBankId(event.target.value);
            setPlanId(null);
            setShowError(false);
          }}
          className="h-14 w-full appearance-none rounded-lg bg-soft pr-12 pl-5 text-base font-medium transition-colors duration-150 hover:bg-soft-deep"
        >
          {EMI_BANKS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </div>

      <fieldset className="mt-5" aria-describedby={showError ? 'emi-error' : undefined}>
        <legend className="mb-2 text-sm font-semibold">Installment plan</legend>
        <div className="space-y-2">
          {plans.map((item) => {
            const itemQuote = quoteEmi(amount, item);
            const isAvailable = amount >= item.minAmount;
            return (
              <label
                key={item.id}
                className="flex min-h-16 items-center gap-3 rounded-lg bg-soft px-5 py-2.5 transition duration-150 not-has-disabled:hover:bg-soft-deep has-checked:bg-brand-soft has-checked:ring-2 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-disabled:text-muted"
              >
                <input
                  type="radio"
                  name="emi-plan"
                  value={item.id}
                  disabled={!isAvailable}
                  checked={planId === item.id}
                  onChange={() => {
                    setPlanId(item.id);
                    setShowError(false);
                  }}
                  className="size-5 shrink-0 accent-brand"
                />
                <span className="flex-1">
                  <span className="block font-semibold">{item.months} months</span>
                  <span className="block text-sm text-muted">
                    {item.rate === 0 ? 'No interest' : `${formatRate(item.rate)} interest`}
                  </span>
                </span>
                <span className="text-right tabular-nums">
                  {isAvailable ? (
                    <>
                      <span className="block font-semibold">{formatBDT(itemQuote.monthly)}/month</span>
                      <span className="block text-sm text-muted">Total {formatBDT(itemQuote.total)}</span>
                    </>
                  ) : (
                    <span className="text-sm">For orders from {formatBDT(item.minAmount)}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
        {plans.length === 0 && (
          <p className="text-muted">
            {bank.name} has no plan with the length this merchant allows. Choose another bank.
          </p>
        )}
        {showError && (
          <p id="emi-error" role="alert" className="mt-2 text-sm text-bad">
            Choose an installment plan to continue.
          </p>
        )}
      </fieldset>

      <Button type="submit" className="mt-5 w-full">
        Continue to card details
      </Button>
      <p className="mt-3 text-sm text-muted">
        Demo rates. Real rates and terms are set by the card issuing bank.
      </p>
    </form>
  );
}
