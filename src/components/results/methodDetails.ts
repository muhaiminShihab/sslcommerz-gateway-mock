import type { DetailItem } from '@/components/common/DetailList';
import type { Transaction } from '@/types';
import { formatBDT } from '@/utils/format';

/** Rows describing the payment method, shared by every page that shows one. */
export function getMethodDetails({ method }: Transaction): DetailItem[] {
  if (!method) return [];
  const rows: DetailItem[] = [
    { label: 'Payment method', value: [method.label, method.detail].filter(Boolean).join(' ') },
  ];
  if (method.emi) {
    rows.push({
      label: 'EMI plan',
      value: `${method.emi.bankName}, ${method.emi.months} × ${formatBDT(method.emi.monthly)}`,
    });
  }
  return rows;
}
