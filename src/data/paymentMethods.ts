import type { MobileProvider, PaymentCategory } from '@/types';

export const PAYMENT_CATEGORIES: { id: PaymentCategory; label: string; shortLabel?: string }[] = [
  { id: 'card', label: 'Cards' },
  { id: 'mobile', label: 'Mobile Banking', shortLabel: 'Mobile' },
  { id: 'bank', label: 'Net Banking', shortLabel: 'Net bank' },
  { id: 'emi', label: 'EMI' },
];

export const MOBILE_PROVIDERS: MobileProvider[] = [
  { id: 'bkash', name: 'bKash', color: '#d0115f', demoAccount: '01700000001' },
  { id: 'nagad', name: 'Nagad', color: '#c9301c', demoAccount: '01700000002' },
  { id: 'rocket', name: 'Rocket', color: '#7f2f8a', demoAccount: '01700000003' },
  { id: 'upay', name: 'Upay', color: '#0a5aa6', demoAccount: '01700000004' },
];

export function getMobileProvider(id: string | undefined): MobileProvider | undefined {
  return MOBILE_PROVIDERS.find((provider) => provider.id === id);
}
