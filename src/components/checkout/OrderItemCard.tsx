import { Package } from 'lucide-react';
import { RollingStepper } from '@/components/motion-brew/rolling-stepper';
import type { Order } from '@/types';
import { formatBDT } from '@/utils/format';
import { getOrderSubtotal, MAX_QUANTITY } from '@/utils/orders';

interface OrderItemCardProps {
  order: Order;
  onQuantityChange: (quantity: number) => void;
}

export function OrderItemCard({ order, onQuantityChange }: OrderItemCardProps) {
  return (
    <section className="rounded-xl bg-white p-5 sm:p-6" aria-labelledby="order-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="order-heading" className="text-lg font-semibold">
          Your order
        </h2>
        <p className="text-sm text-muted tabular-nums">{order.id}</p>
      </div>

      <div className="mt-4 flex gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-soft text-(--accent)">
          <Package className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">{order.productName}</h3>
          <p className="mt-0.5 text-sm text-muted">{order.productDescription}</p>
          <p className="mt-1 text-sm tabular-nums">{formatBDT(order.unitPrice)} each</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {order.paid ? (
          <p className="text-muted">Quantity {order.quantity}</p>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted" aria-hidden>
              Quantity
            </span>
            <RollingStepper
              value={order.quantity}
              onValueChange={onQuantityChange}
              min={1}
              max={MAX_QUANTITY}
            />
          </div>
        )}
        <p className="font-semibold tabular-nums">{formatBDT(getOrderSubtotal(order))}</p>
      </div>
    </section>
  );
}
