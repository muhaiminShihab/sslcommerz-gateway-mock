import type { Bank, DemoBankAccount } from '@/types';

export const BANKS: Bank[] = [
  { id: 'city', name: 'City Bank', color: '#b3202c', featured: true },
  { id: 'brac', name: 'BRAC Bank', color: '#0063a6', featured: true },
  { id: 'dbbl', name: 'Dutch-Bangla Bank', color: '#1b7a3d', featured: true },
  { id: 'ebl', name: 'Eastern Bank', color: '#1d3f77', featured: true },
  { id: 'ibbl', name: 'Islami Bank', color: '#0a6b4b', featured: false },
  { id: 'bankasia', name: 'Bank Asia', color: '#7a1f3d', featured: false },
  { id: 'mtb', name: 'Mutual Trust Bank', color: '#a3271f', featured: false },
  { id: 'abbank', name: 'AB Bank', color: '#8c1d2f', featured: false },
  { id: 'prime', name: 'Prime Bank', color: '#14507a', featured: false },
  { id: 'southeast', name: 'Southeast Bank', color: '#2b5d2e', featured: false },
];

export const DEMO_BANK_ACCOUNTS: DemoBankAccount[] = [
  { id: 'savings', label: 'Demo savings account', maskedNumber: '•••• 4821', balance: 84250.75 },
  { id: 'current', label: 'Demo current account', maskedNumber: '•••• 9034', balance: 215600 },
];

export function getBank(id: string | undefined): Bank | undefined {
  return BANKS.find((bank) => bank.id === id);
}
