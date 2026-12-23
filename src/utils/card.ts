import { CARD_BRANDS, DEMO_CARDHOLDER, getCardBrand } from '@/data/cardBrands';
import type { CardBrand, CardBrandId } from '@/types';
import { digitsOnly } from './format';

export interface CardFormValues {
  number: string;
  name: string;
  expiry: string;
  cvv: string;
}

export type CardFormErrors = Partial<Record<keyof CardFormValues, string>>;

export const EMPTY_CARD: CardFormValues = { number: '', name: '', expiry: '', cvv: '' };

export function detectCardBrand(number: string): CardBrand | undefined {
  const digits = digitsOnly(number);
  return CARD_BRANDS.find((brand) => brand.pattern.test(digits));
}

export function formatCardNumber(value: string): string {
  const brand = detectCardBrand(value);
  const digits = digitsOnly(value).slice(0, brand?.length ?? 16);
  const parts: string[] = [];
  let start = 0;
  for (const size of brand?.groups ?? [4, 4, 4, 4]) {
    if (start >= digits.length) break;
    parts.push(digits.slice(start, start + size));
    start += size;
  }
  return parts.join(' ');
}

export function formatExpiry(value: string): string {
  let digits = digitsOnly(value).slice(0, 4);
  if (/^[2-9]/.test(digits)) digits = `0${digits}`.slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

/** Test card values with an expiry that is always in the future. */
export function createDemoCard(brandId: CardBrandId, now = new Date()): CardFormValues {
  const brand = getCardBrand(brandId);
  return {
    number: formatCardNumber(brand.testNumber),
    name: DEMO_CARDHOLDER,
    expiry: `12/${String(now.getFullYear() + 2).slice(-2)}`,
    cvv: '1'.repeat(brand.cvvLength),
  };
}

function validateNumber(value: string, acceptedBrands: CardBrandId[]): string | undefined {
  const digits = digitsOnly(value);
  if (!digits) return 'Enter the card number.';
  const brand = detectCardBrand(digits);
  if (!brand || !acceptedBrands.includes(brand.id)) return 'This card type is not accepted here.';
  if (digits.length < brand.length) return `A ${brand.name} number has ${brand.length} digits.`;
  if (digits !== brand.testNumber) {
    return 'Only sandbox test cards work here. Do not enter a real card; use "Fill demo card".';
  }
  return undefined;
}

function validateExpiry(value: string, now: Date): string | undefined {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return 'Use the MM/YY format.';
  const month = Number(match[1]);
  if (month < 1 || month > 12) return 'The month must be between 01 and 12.';
  const firstDayAfterExpiry = new Date(2000 + Number(match[2]), month, 1);
  return firstDayAfterExpiry <= now ? 'This expiry date has passed.' : undefined;
}

export function validateCard(
  values: CardFormValues,
  acceptedBrands: CardBrandId[],
  now = new Date(),
): CardFormErrors {
  const cvvLength = detectCardBrand(values.number)?.cvvLength ?? 3;
  const candidates: CardFormErrors = {
    number: validateNumber(values.number, acceptedBrands),
    name: values.name.trim().length < 3 ? 'Enter the name on the card.' : undefined,
    expiry: validateExpiry(values.expiry, now),
    cvv: values.cvv.length !== cvvLength ? `Enter the ${cvvLength}-digit code.` : undefined,
  };
  return Object.fromEntries(Object.entries(candidates).filter(([, message]) => message));
}
