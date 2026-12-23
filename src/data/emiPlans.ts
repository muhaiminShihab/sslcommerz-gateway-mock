import type { EmiBank, EmiPlan } from '@/types';

export const EMI_PLANS: EmiPlan[] = [
  { id: 'emi-3', months: 3, rate: 0, minAmount: 0 },
  { id: 'emi-6', months: 6, rate: 0.04, minAmount: 0 },
  { id: 'emi-9', months: 9, rate: 0.06, minAmount: 0 },
  { id: 'emi-12', months: 12, rate: 0.085, minAmount: 0 },
  { id: 'emi-18', months: 18, rate: 0.12, minAmount: 10000 },
  { id: 'emi-24', months: 24, rate: 0.15, minAmount: 10000 },
];

export const EMI_BANKS: EmiBank[] = [
  { id: 'city', name: 'City Bank', planIds: ['emi-3', 'emi-6', 'emi-9', 'emi-12', 'emi-18', 'emi-24'] },
  { id: 'brac', name: 'BRAC Bank', planIds: ['emi-3', 'emi-6', 'emi-9', 'emi-12', 'emi-18'] },
  { id: 'ebl', name: 'Eastern Bank', planIds: ['emi-3', 'emi-6', 'emi-12', 'emi-24'] },
  { id: 'dbbl', name: 'Dutch-Bangla Bank', planIds: ['emi-3', 'emi-6', 'emi-12'] },
  { id: 'mtb', name: 'Mutual Trust Bank', planIds: ['emi-3', 'emi-6', 'emi-9'] },
];
