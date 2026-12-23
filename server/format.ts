import { createHash, randomBytes } from 'node:crypto';

export const md5 = (value: string) => createHash('md5').update(value).digest('hex');
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

/** Amounts travel as strings with two decimals. */
export const money = (amount: number) => amount.toFixed(2);

/** Dhaka time as "YYYY-MM-DD HH:MM:SS", the format SSLCommerz uses everywhere. */
export function dhakaTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('sv-SE', { timeZone: 'Asia/Dhaka' });
}

/** 32 uppercase hex characters, e.g. F9B037D45070BA6B136C75F9732B0952 */
export const createSessionKey = () => randomBytes(16).toString('hex').toUpperCase();

/** 13 hex characters, e.g. 59bd63fea5455 */
export const createRefundRefId = () => randomBytes(7).toString('hex').slice(0, 13);

const ID_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/** val_id and bank_tran_id: yyMMddHHmmss plus 15 characters, 27 in all. */
export function createTimedId(timestamp: number): string {
  const time = dhakaTime(timestamp).replace(/\D/g, '').slice(2);
  const tail = Array.from(randomBytes(15), (byte) => ID_CHARACTERS[byte % ID_CHARACTERS.length]);
  return time + tail.join('');
}
