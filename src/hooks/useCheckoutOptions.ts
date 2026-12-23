import { useMemo } from 'react';
import { BANKS } from '@/data/banks';
import { CARD_BRANDS } from '@/data/cardBrands';
import { MOBILE_PROVIDERS, PAYMENT_CATEGORIES } from '@/data/paymentMethods';
import type { CheckoutOptions, PaymentCategory } from '@/types';
import { usePayment } from './usePayment';

const CARD_IDS = CARD_BRANDS.map((brand) => brand.id);

const METHOD_IDS: Record<PaymentCategory, string[]> = {
  card: CARD_IDS,
  mobile: MOBILE_PROVIDERS.map((provider) => provider.id),
  bank: BANKS.map((bank) => bank.id),
  emi: CARD_IDS,
};

const NO_LIMITS = { maxMonths: null, selectedMonths: null };

/** Which methods this payment offers. A merchant's API request can narrow the list. */
export function useCheckoutOptions(): CheckoutOptions {
  const { session } = usePayment();

  return useMemo(() => {
    const allows = (methodId: string) => !session || session.methodIds.includes(methodId);
    const hasEmi = !session || session.emi !== null;
    return {
      allows,
      emi: session?.emi ?? NO_LIMITS,
      categories: PAYMENT_CATEGORIES.map((category) => category.id).filter(
        (id) => METHOD_IDS[id].some(allows) && (id !== 'emi' || hasEmi),
      ),
    };
  }, [session]);
}
