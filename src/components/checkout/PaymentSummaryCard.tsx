import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { CardMark, MethodMark } from '@/components/common/MethodMark';
import { CARD_BRANDS } from '@/data/cardBrands';
import { MOBILE_PROVIDERS } from '@/data/paymentMethods';
import type { Order } from '@/types';
import { formatBDT } from '@/utils/format';
import { getOrderSubtotal, getOrderTotal } from '@/utils/orders';

interface PaymentSummaryCardProps {
  order: Order;
  onPay: () => void;
  onNewOrder: () => void;
}

export function PaymentSummaryCard({ order, onPay, onNewOrder }: PaymentSummaryCardProps) {
  return (
    <section className="rounded-xl bg-white p-5 sm:p-6" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="mb-3 text-lg font-semibold">
        Payment summary
      </h2>
      <dl className="space-y-2 tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Subtotal</dt>
          <dd>{formatBDT(getOrderSubtotal(order))}</dd>
        </div>
        {order.charges.map((charge) => (
          <div key={charge.label} className="flex justify-between gap-4">
            <dt className="text-muted">{charge.label}</dt>
            <dd>{formatBDT(charge.amount)}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
          <dt className="font-semibold">Total (BDT)</dt>
          <dd className="text-3xl font-bold">{formatBDT(getOrderTotal(order))}</dd>
        </div>
      </dl>

      {order.paid ? (
        <Button className="mt-5 w-full" onClick={onNewOrder}>
          Start a new order
        </Button>
      ) : (
        <Button className="group mt-5 w-full" onClick={onPay}>
          Pay Now
          <ArrowRight
            className="size-5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden
          />
        </Button>
      )}

      <p className="mt-5 text-sm text-muted">Pay by card, mobile banking, net banking or EMI.</p>
      <div className="mt-2 flex gap-2" aria-hidden>
        {CARD_BRANDS.map((brand) => (
          <CardMark key={brand.id} brandId={brand.id} />
        ))}
      </div>
      <div className="mt-2 flex gap-2" aria-hidden>
        {MOBILE_PROVIDERS.map((provider) => (
          <MethodMark key={provider.id} methodId={provider.id} className="size-7" />
        ))}
      </div>
    </section>
  );
}
