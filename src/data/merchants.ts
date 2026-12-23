import type { Merchant } from '@/types';

export const MERCHANTS: Merchant[] = [
  {
    id: 'demo-hosting',
    name: 'Demo Hosting',
    tagline: 'Web hosting for small teams',
    initials: 'DH',
    accent: '#0b6b5d',
  },
  {
    id: 'demo-gadgets',
    name: 'Demo Gadgets',
    tagline: 'Electronics, delivered nationwide',
    initials: 'DG',
    accent: '#38415c',
  },
  {
    id: 'demo-travels',
    name: 'Demo Travels',
    tagline: 'Domestic flights and holidays',
    initials: 'DT',
    accent: '#a8441c',
  },
];

export function getMerchant(id: string): Merchant {
  return MERCHANTS.find((merchant) => merchant.id === id) ?? MERCHANTS[0];
}
