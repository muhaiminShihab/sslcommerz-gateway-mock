import type { FailureReason } from '@/types';

export const FAILURE_REASONS: FailureReason[] = [
  {
    id: 'insufficient-funds',
    title: 'Insufficient balance',
    message: 'The account does not have enough balance for this payment.',
    categories: ['card', 'mobile', 'bank', 'emi'],
  },
  {
    id: 'issuer-declined',
    title: 'Declined by the issuing bank',
    message: 'The bank that issued the card did not approve this payment.',
    categories: ['card', 'emi'],
  },
  {
    id: 'authentication-failed',
    title: 'Card verification failed',
    message: 'The issuing bank could not verify the cardholder.',
    categories: ['card', 'emi'],
  },
  {
    id: 'limit-exceeded',
    title: 'Transaction limit exceeded',
    message: 'This payment is above the daily limit set on the account.',
    categories: ['card', 'mobile', 'bank', 'emi'],
  },
  {
    id: 'provider-timeout',
    title: 'Provider did not respond',
    message: 'The payment provider took too long to respond, so the payment was stopped.',
    categories: ['mobile', 'bank'],
  },
];
