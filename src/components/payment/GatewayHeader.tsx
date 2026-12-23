import { CircleHelp, Headset, ReceiptText, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { DetailList } from '@/components/common/DetailList';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { MerchantLogo } from '@/components/common/MerchantLogo';
import { Modal } from '@/components/common/Modal';
import { BlurAccordion } from '@/components/motion-brew/blur-accordion';
import { FAQ_ITEMS } from '@/data/help';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import type { CheckoutSession } from '@/types';
import { formatBDT, formatDateTime } from '@/utils/format';
import { CancelPayment } from './CancelPayment';

type InfoPanel = 'support' | 'faq' | 'details';

const INFO_LINKS: { id: InfoPanel; label: string; icon: LucideIcon }[] = [
  { id: 'support', label: 'Support', icon: Headset },
  { id: 'faq', label: 'FAQ', icon: CircleHelp },
  { id: 'details', label: 'Details', icon: ReceiptText },
];

const formatForeign = ({ currency, currencyAmount }: CheckoutSession) =>
  `${currency} ${currencyAmount.toFixed(2)}`;

export function GatewayHeader() {
  const transaction = useActiveTransaction();
  const { order, session } = usePayment();
  const [openPanel, setOpenPanel] = useState<InfoPanel | null>(null);
  const closePanel = () => setOpenPanel(null);

  return (
    <header>
      <div className="flex items-center justify-between py-1 pr-1 pl-3">
        <GatewayLogo inverted />
        <CancelPayment />
      </div>

      <div className="px-3 pt-4 text-center">
        <MerchantLogo
          merchant={order.merchant}
          className="mx-auto size-16 text-xl ring-4 ring-white/25"
        />
        <p className="mt-3 font-semibold">{transaction.merchantName}</p>
        <h1 className="text-4xl leading-tight font-bold tabular-nums">
          <span className="sr-only">Pay </span>
          {formatBDT(transaction.amount)}
        </h1>
        <p className="mt-0.5 text-sm text-white/90 tabular-nums">
          Transaction ID: <span className="break-words">{transaction.id}</span>
        </p>
        {session && session.currency !== 'BDT' && (
          <p className="text-sm text-white/90 tabular-nums">
            {formatForeign(session)} at {session.currencyRate.toFixed(2)} BDT
          </p>
        )}
      </div>

      <div className="mt-3 mb-2 flex justify-center">
        {INFO_LINKS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setOpenPanel(id)}
            className="flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-black/15 focus-visible:outline-white"
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {openPanel === 'support' && (
        <Modal title="Support" onClose={closePanel}>
          <p>
            This is a demo, so there is no support desk behind it.{' '}
            {session
              ? 'To start over, cancel this payment and begin again from the merchant website.'
              : 'If a payment gets stuck, open Test controls at the top of the page and choose Reset transaction.'}
          </p>
          <p className="mt-3 text-muted">
            For the real gateway, contact SSLCommerz through its official website.
          </p>
        </Modal>
      )}
      {openPanel === 'faq' && (
        <Modal title="Questions and answers" onClose={closePanel}>
          <BlurAccordion items={FAQ_ITEMS} className="-mx-3 w-auto p-0" />
        </Modal>
      )}
      {openPanel === 'details' && (
        <Modal title="Transaction details" onClose={closePanel}>
          <DetailList
            items={[
              { label: 'Merchant', value: transaction.merchantName },
              { label: 'Product', value: `${order.productName} × ${order.quantity}` },
              ...(session ? [] : [{ label: 'Order ID', value: transaction.orderId }]),
              { label: 'Transaction ID', value: transaction.id },
              { label: 'Started', value: formatDateTime(transaction.createdAt) },
              { label: 'Amount', value: formatBDT(transaction.amount) },
            ]}
          />
        </Modal>
      )}
    </header>
  );
}
