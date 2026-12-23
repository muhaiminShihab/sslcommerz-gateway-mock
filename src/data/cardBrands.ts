import type { CardBrand, CardBrandId } from '@/types';

/**
 * Visa, Mastercard and Amex numbers are the ones SSLCommerz publishes for its
 * sandbox. The UnionPay number is a widely published gateway test number.
 */
export const CARD_BRANDS: CardBrand[] = [
  {
    id: 'visa',
    name: 'Visa',
    pattern: /^4/,
    length: 16,
    cvvLength: 3,
    groups: [4, 4, 4, 4],
    testNumber: '4111111111111111',
  },
  {
    id: 'mastercard',
    name: 'Mastercard',
    pattern: /^(5[1-5]|2[2-7])/,
    length: 16,
    cvvLength: 3,
    groups: [4, 4, 4, 4],
    testNumber: '5111111111111111',
  },
  {
    id: 'amex',
    name: 'American Express',
    pattern: /^3[47]/,
    length: 15,
    cvvLength: 4,
    groups: [4, 6, 5],
    testNumber: '371111111111111',
  },
  {
    id: 'unionpay',
    name: 'UnionPay',
    pattern: /^62/,
    length: 16,
    cvvLength: 3,
    groups: [4, 4, 4, 4],
    testNumber: '6200000000000005',
  },
];

export const DEMO_CARDHOLDER = 'DEMO CUSTOMER';

export function getCardBrand(id: CardBrandId): CardBrand {
  return CARD_BRANDS.find((brand) => brand.id === id) ?? CARD_BRANDS[0];
}
