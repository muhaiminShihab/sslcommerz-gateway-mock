import { CircleAlert, CircleCheck } from 'lucide-react';
import type { Transaction } from '@/types';
import { formatBDT } from '@/utils/format';

/** Tells the customer how the last attempt ended once they are back at the merchant. */
export function ReturnNotice({ result }: { result: Transaction }) {
  const isPaid = result.status === 'success';
  const Icon = isPaid ? CircleCheck : CircleAlert;

  return (
    <div
      role="status"
      className={`flex animate-enter gap-3 rounded-xl p-5 ${isPaid ? 'bg-ok-soft text-ok' : 'bg-hold-soft text-hold'}`}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">
          {isPaid
            ? `Order ${result.orderId} is paid`
            : result.status === 'failed'
              ? 'Your payment did not go through'
              : 'You cancelled the payment'}
        </p>
        <p className="text-sm text-ink">
          {isPaid
            ? `We received ${formatBDT(result.amount)} by ${result.method?.label}.`
            : 'Your order is still here. Press Pay Now when you want to try again.'}
        </p>
      </div>
    </div>
  );
}
