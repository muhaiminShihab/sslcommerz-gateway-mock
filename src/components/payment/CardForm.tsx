import { CalendarDays, CreditCard, FlaskConical, UserRound } from 'lucide-react';
import { LayoutGroup } from 'motion/react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { CardMark } from '@/components/common/MethodMark';
import { CvcIcon, PayButton } from '@/components/motion-brew/pay-button';
import { SoftField } from '@/components/motion-brew/soft-field';
import { PageOutcomePicker } from '@/components/sandbox/OutcomePicker';
import { getCardBrand } from '@/data/cardBrands';
import { useSandbox } from '@/hooks/useSandbox';
import type { CardBrand, CardBrandId } from '@/types';
import {
  createDemoCard,
  detectCardBrand,
  EMPTY_CARD,
  formatCardNumber,
  formatExpiry,
  validateCard,
  type CardFormValues,
} from '@/utils/card';
import { digitsOnly } from '@/utils/format';

interface CardFormProps {
  acceptedBrands: CardBrandId[];
  submitLabel: string;
  /** Receives only the brand and last four digits. The rest stays in this form. */
  onSubmit: (card: { brand: CardBrand; lastFour: string }) => void;
}

const FIELD_ORDER = ['number', 'name', 'expiry', 'cvv'] as const;

/** Long enough to see the button spin before the next page opens. */
const CHECK_MS = 700;

export function CardForm({ acceptedBrands, submitLabel, onSubmit }: CardFormProps) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<number>(undefined);
  const { settings } = useSandbox();
  const [values, setValues] = useState<CardFormValues>(EMPTY_CARD);
  const [demoBrand, setDemoBrand] = useState<CardBrandId>(acceptedBrands[0]);
  const [focused, setFocused] = useState<string | null>(null);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  const [isPending, setPending] = useState(false);

  const detected = detectCardBrand(values.number);
  const errors = validateCard(values, acceptedBrands);
  const isReady = Object.keys(errors).length === 0;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function update(field: keyof CardFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isPending) return;
    if (!isReady || !detected) {
      setWasSubmitted(true);
      const firstInvalid = FIELD_ORDER.find((field) => errors[field]);
      formRef.current?.querySelector<HTMLInputElement>(`[name="demo-${firstInvalid}"]`)?.focus();
      return;
    }
    setPending(true);
    const card = { brand: detected, lastFour: digitsOnly(values.number).slice(-4) };
    timerRef.current = window.setTimeout(() => onSubmit(card), CHECK_MS);
  }

  const shared = { uid, focused, setFocused, disabled: isPending, forceError: wasSubmitted };

  return (
    <form ref={formRef} noValidate autoComplete="off" onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-hold-soft p-1.5">
        <fieldset className="flex pl-1.5">
          <legend className="sr-only">Demo card brand</legend>
          {acceptedBrands.map((brandId) => (
            <label
              key={brandId}
              className="flex h-11 items-center rounded-md px-1.5 transition duration-150 min-[360px]:px-2 has-checked:bg-white has-focus-visible:outline-2 not-has-checked:opacity-60 not-has-checked:hover:opacity-100"
            >
              <input
                type="radio"
                name="demo-brand"
                className="sr-only"
                checked={demoBrand === brandId}
                onChange={() => setDemoBrand(brandId)}
              />
              <CardMark brandId={brandId} />
              <span className="sr-only">{getCardBrand(brandId).name}</span>
            </label>
          ))}
        </fieldset>
        <button
          type="button"
          disabled={isPending}
          onClick={() => setValues(createDemoCard(demoBrand))}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-semibold whitespace-nowrap transition duration-150 hover:bg-canvas active:scale-95 sm:flex-none"
        >
          <FlaskConical className="size-4 text-hold" aria-hidden />
          Fill demo card
        </button>
      </div>

      <LayoutGroup id={uid}>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <SoftField
            {...shared}
            id="number"
            wide
            className="col-span-2"
            label="Card number"
            icon={<CreditCard className="size-5" strokeWidth={1.75} />}
            value={values.number}
            valid={!errors.number}
            error={errors.number}
            onChange={(value) => update('number', formatCardNumber(value))}
            right={detected && <CardMark brandId={detected.id} />}
            inputProps={{ name: 'demo-number', inputMode: 'numeric' }}
          />
          <SoftField
            {...shared}
            id="name"
            className="col-span-2"
            label="Cardholder name"
            icon={<UserRound className="size-5" strokeWidth={1.75} />}
            value={values.name}
            valid={!errors.name}
            error={errors.name}
            onChange={(value) => update('name', value.toUpperCase())}
            inputProps={{ name: 'demo-name' }}
          />
          <SoftField
            {...shared}
            id="expiry"
            label="Expiry date"
            icon={<CalendarDays className="size-5" strokeWidth={1.75} />}
            value={values.expiry}
            valid={!errors.expiry}
            error={errors.expiry}
            onChange={(value) => update('expiry', formatExpiry(value))}
            inputProps={{ name: 'demo-expiry', inputMode: 'numeric' }}
          />
          <SoftField
            {...shared}
            id="cvv"
            label="CVV"
            icon={<CvcIcon />}
            value={values.cvv}
            valid={!errors.cvv}
            error={errors.cvv}
            onChange={(value) =>
              update('cvv', digitsOnly(value).slice(0, detected?.cvvLength ?? 4))
            }
            inputProps={{ name: 'demo-cvv', inputMode: 'numeric' }}
          />
        </div>
      </LayoutGroup>

      {/* With the OTP step on, that page is the last one and asks instead. */}
      {!settings.requireVerification && <PageOutcomePicker className="mt-4" />}

      <div className="mt-4">
        <PayButton
          label={submitLabel}
          pendingLabel="Checking card"
          ready={isReady}
          pending={isPending}
        />
      </div>
    </form>
  );
}
