import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { CustomerCard } from '@/components/checkout/CustomerCard';
import { OrderItemCard } from '@/components/checkout/OrderItemCard';
import { PaymentSummaryCard } from '@/components/checkout/PaymentSummaryCard';
import { ReturnNotice } from '@/components/checkout/ReturnNotice';
import { MerchantLogo } from '@/components/common/MerchantLogo';
import { usePageTitle } from '@/hooks/usePageTitle';
import { usePayment } from '@/hooks/usePayment';
import { ROUTES } from '@/utils/routes';

export function MerchantCheckoutPage() {
  const navigate = useNavigate();
  const { order, lastResult, setQuantity, startPayment, startNewOrder } = usePayment();
  usePageTitle(`${order.merchant.name} checkout`);

  function payNow() {
    startPayment();
    navigate(ROUTES.gateway);
  }

  return (
    <div style={{ '--accent': order.merchant.accent } as CSSProperties} className="flex-1">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <MerchantLogo merchant={order.merchant} className="size-11" />
          <div>
            <p className="leading-tight font-semibold">{order.merchant.name}</p>
            <p className="text-sm text-muted">{order.merchant.tagline}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <h1 className="text-2xl font-bold">Checkout</h1>
        {lastResult && (
          <div className="mt-4">
            <ReturnNotice result={lastResult} />
          </div>
        )}
        <div className="mt-4 grid items-start gap-4 md:grid-cols-[1fr_340px] md:gap-6">
          <div className="space-y-4 md:space-y-6">
            <OrderItemCard order={order} onQuantityChange={setQuantity} />
            <CustomerCard customer={order.customer} />
          </div>
          <PaymentSummaryCard order={order} onPay={payNow} onNewOrder={() => startNewOrder()} />
        </div>
      </div>
    </div>
  );
}
