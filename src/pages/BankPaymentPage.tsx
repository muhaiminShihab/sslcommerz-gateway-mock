import { useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { DemoHint } from '@/components/common/DemoHint';
import { DetailList } from '@/components/common/DetailList';
import { MethodPageHeader } from '@/components/payment/MethodPageHeader';
import { SlideToPay } from '@/components/payment/SlideToPay';
import { DEMO_BANK_ACCOUNTS, getBank } from '@/data/banks';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';
import type { Bank } from '@/types';
import { formatBDT } from '@/utils/format';
import { categoryPath } from '@/utils/routes';

export function BankPaymentPage() {
  const bank = getBank(useParams().bankId);
  const { allows } = useCheckoutOptions();
  if (!bank || !allows(bank.id)) return <Navigate to={categoryPath('bank')} replace />;
  return <BankPaymentFlow key={bank.id} bank={bank} />;
}

function BankPaymentFlow({ bank }: { bank: Bank }) {
  const { submitPayment } = usePayment();
  const transaction = useActiveTransaction();
  const [accountId, setAccountId] = useState(DEMO_BANK_ACCOUNTS[0].id);
  const account = DEMO_BANK_ACCOUNTS.find((item) => item.id === accountId) ?? DEMO_BANK_ACCOUNTS[0];
  usePageTitle(`Pay with ${bank.name}`);

  return (
    <GatewayLayout
      accent={bank.color}
      header={<MethodPageHeader methodId={bank.id} title={bank.name} backTo={categoryPath('bank')} />}
    >
      <GatewayPanel>
        <DemoHint>The real bank would ask you to log in here. This demo skips the login.</DemoHint>

        <fieldset className="mt-5">
          <legend className="mb-2 text-sm font-semibold">Pay from</legend>
          <div className="space-y-2">
            {DEMO_BANK_ACCOUNTS.map((item) => (
              <label
                key={item.id}
                className="flex min-h-16 items-center gap-3 rounded-lg bg-soft px-5 py-2.5 transition duration-150 hover:bg-soft-deep has-checked:ring-2 has-checked:ring-(--accent) has-focus-visible:outline-2 has-focus-visible:outline-offset-4"
              >
                <input
                  type="radio"
                  name="bank-account"
                  checked={accountId === item.id}
                  onChange={() => setAccountId(item.id)}
                  className="size-5 shrink-0 accent-(--accent)"
                />
                <span className="flex-1">
                  <span className="block font-semibold">{item.label}</span>
                  <span className="block text-sm text-muted">{item.maskedNumber}</span>
                </span>
                <span className="text-sm tabular-nums">{formatBDT(item.balance)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <DetailList
          className="mt-3 mb-4"
          items={[
            { label: 'Pay to', value: transaction.merchantName },
            { label: 'Reference', value: transaction.id },
          ]}
        />

        <SlideToPay
          label="Slide to authorise"
          onConfirm={() =>
            submitPayment({
              category: 'bank',
              methodId: bank.id,
              label: bank.name,
              detail: account.maskedNumber,
            })
          }
        />
      </GatewayPanel>
    </GatewayLayout>
  );
}
