import { dhakaTimestamp } from './format';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join('');
}

/** e.g. MOCK-261223161204-A7K2QF */
export function createTransactionId(now = new Date()): string {
  return `MOCK-${dhakaTimestamp(now).slice(2)}-${randomCode(6)}`;
}

/** e.g. BANK261223161204X9TQ4M2B */
export function createBankTransactionId(now = new Date()): string {
  return `BANK${dhakaTimestamp(now).slice(2)}${randomCode(8)}`;
}

/** e.g. ORD-20261223-001 */
export function createOrderId(sequence: number, now = new Date()): string {
  return `ORD-${dhakaTimestamp(now).slice(0, 8)}-${String(sequence).padStart(3, '0')}`;
}
