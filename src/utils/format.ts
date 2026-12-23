const DHAKA_TIME_ZONE = 'Asia/Dhaka';

const amountFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: DHAKA_TIME_ZONE,
});

/** Formats taka with South Asian digit grouping, e.g. ৳1,24,990.00 */
export function formatBDT(amount: number): string {
  return `৳${amountFormatter.format(amount)}`;
}

export function formatDateTime(timestamp: number): string {
  return dateTimeFormatter.format(timestamp);
}

export function formatRate(rate: number): string {
  return `${Number((rate * 100).toFixed(2))}%`;
}

/** Date and time in Dhaka as digits only: YYYYMMDDHHmmss */
export function dhakaTimestamp(date: Date): string {
  return date.toLocaleString('sv-SE', { timeZone: DHAKA_TIME_ZONE }).replace(/\D/g, '');
}

export function maskMobile(number: string): string {
  return `${number.slice(0, 4)}•••••${number.slice(-2)}`;
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}
