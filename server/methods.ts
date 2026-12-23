import { readdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { BANKS } from '../src/data/banks.ts';
import { CARD_BRANDS } from '../src/data/cardBrands.ts';
import { MOBILE_PROVIDERS } from '../src/data/paymentMethods.ts';

export type GatewayType = 'visa' | 'master' | 'amex' | 'othercards' | 'internetbanking' | 'mobilebanking';

export interface GatewayMethod {
  /** The id the checkout pages use, e.g. "bkash". */
  id: string;
  name: string;
  /** SSLCommerz's own name for the channel, used in multi_card_name, desc and cardname. */
  gw: string;
  type: GatewayType;
  /** Result fields for a payment made with this method. */
  cardType: string;
  cardBrand: string;
  cardNo: string;
  cardIssuer: string;
}

const CARD_DETAILS: Record<string, Pick<GatewayMethod, 'gw' | 'type' | 'cardType' | 'cardBrand' | 'cardIssuer'>> = {
  visa: { gw: 'visacard', type: 'visa', cardType: 'VISA-Dutch Bangla', cardBrand: 'VISA', cardIssuer: 'TRUST BANK, LTD.' },
  mastercard: { gw: 'mastercard', type: 'master', cardType: 'MASTER-Dutch Bangla', cardBrand: 'MASTERCARD', cardIssuer: 'TRUST BANK, LTD.' },
  amex: { gw: 'amexcard', type: 'amex', cardType: 'AMEX-City Bank', cardBrand: 'AMEX', cardIssuer: 'THE CITY BANK, LTD.' },
  unionpay: { gw: 'unionpay', type: 'othercards', cardType: 'UNIONPAY-Mutual Trust Bank', cardBrand: 'UNIONPAY', cardIssuer: 'MUTUAL TRUST BANK, LTD.' },
};

const WALLET_DETAILS: Record<string, { gw: string; cardType: string; cardIssuer: string }> = {
  bkash: { gw: 'bkash', cardType: 'BKASH-BKash', cardIssuer: 'BKash Mobile Banking' },
  nagad: { gw: 'nagad', cardType: 'NAGAD-Nagad', cardIssuer: 'Nagad' },
  rocket: { gw: 'dbblmobilebanking', cardType: 'DBBLMOBILEB-Dbbl Mobile Banking', cardIssuer: 'DBBL Mobile Banking' },
  upay: { gw: 'upay', cardType: 'UPAY-Upay', cardIssuer: 'Upay' },
};

/** Banks whose channel name differs from our id. */
const BANK_GW: Record<string, string> = { mtb: 'mtbl' };

const maskCard = (number: string) =>
  number.slice(0, 6) + 'X'.repeat(number.length - 10) + number.slice(-4);

export const METHODS: GatewayMethod[] = [
  ...CARD_BRANDS.map((brand) => ({
    id: brand.id,
    name: brand.name,
    cardNo: maskCard(brand.testNumber),
    ...CARD_DETAILS[brand.id],
  })),
  ...MOBILE_PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.name,
    type: 'mobilebanking' as const,
    cardBrand: 'MOBILEBANKING',
    cardNo: '',
    ...WALLET_DETAILS[provider.id],
  })),
  ...BANKS.map((bank) => ({
    id: bank.id,
    name: bank.name,
    type: 'internetbanking' as const,
    gw: BANK_GW[bank.id] ?? bank.id,
    cardType: `${bank.name.replace(/\W/g, '').toUpperCase()}IB-${bank.name}`,
    cardBrand: 'IB',
    cardNo: '',
    cardIssuer: bank.name,
  })),
];

export const getMethod = (idOrGw: string) =>
  METHODS.find((method) => method.id === idOrGw || method.gw === idOrGw);

const GROUPS: Record<string, GatewayType[]> = {
  internetbank: ['internetbanking'],
  mobilebank: ['mobilebanking'],
  othercard: ['othercards'],
};

function matchesCode(method: GatewayMethod, code: string): boolean {
  if (method.gw === code || method.id === code) return true;
  if (GROUPS[code]?.includes(method.type)) return true;
  // Bank-specific card channels such as brac_visa, city_amex or dbbl_master.
  return /_(visa|master|amex)$/.test(code) && code.endsWith(`_${method.type}`);
}

/** Applies multi_card_name. An empty or unknown list allows every method. */
export function selectMethods(multiCardName: string): { ids: string[]; unknown: string[] } {
  const codes = multiCardName.toLowerCase().split(',').map((code) => code.trim()).filter(Boolean);
  const unknown = codes.filter((code) => !METHODS.some((method) => matchesCode(method, code)));
  const chosen = METHODS.filter((method) => codes.some((code) => matchesCode(method, code)));
  return { ids: (chosen.length > 0 ? chosen : METHODS).map((method) => method.id), unknown };
}

const ICON_FOLDER = new URL('../src/assets/providers/', import.meta.url);

/** Icon file for each method id, e.g. bkash -> bkash.webp */
const ICON_FILES = new Map(
  readdirSync(ICON_FOLDER).map((file) => [file.slice(0, -extname(file).length), file]),
);

export const logoPath = (method: GatewayMethod) => `/gwprocess/v4/image/gw/${ICON_FILES.get(method.id)}`;

export function readLogo(file: string): { type: string; content: Buffer } | null {
  if (![...ICON_FILES.values()].includes(file)) return null;
  return {
    type: extname(file) === '.svg' ? 'image/svg+xml' : `image/${extname(file).slice(1)}`,
    content: readFileSync(new URL(file, ICON_FOLDER)),
  };
}
