import { Smartphone } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Navigate, useParams } from 'react-router';
import { Button } from '@/components/common/Button';
import { DemoHint } from '@/components/common/DemoHint';
import { DetailList } from '@/components/common/DetailList';
import { SoftField } from '@/components/motion-brew/soft-field';
import { StepProgress } from '@/components/motion-brew/verify-flow';
import { MethodPageHeader } from '@/components/payment/MethodPageHeader';
import { OtpStep } from '@/components/payment/OtpStep';
import { SlideToPay } from '@/components/payment/SlideToPay';
import { getMobileProvider } from '@/data/paymentMethods';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';
import type { MobileProvider } from '@/types';
import { digitsOnly, formatBDT, maskMobile } from '@/utils/format';
import { categoryPath } from '@/utils/routes';

const STEPS = ['account', 'otp', 'confirm'] as const;

export function MobilePaymentPage() {
  const provider = getMobileProvider(useParams().providerId);
  const { allows } = useCheckoutOptions();
  if (!provider || !allows(provider.id)) return <Navigate to={categoryPath('mobile')} replace />;
  return <MobilePaymentFlow key={provider.id} provider={provider} />;
}

function MobilePaymentFlow({ provider }: { provider: MobileProvider }) {
  const uid = useId();
  const { submitPayment } = usePayment();
  const transaction = useActiveTransaction();
  const [step, setStep] = useState<(typeof STEPS)[number]>('account');
  const [account, setAccount] = useState('');
  const [focused, setFocused] = useState<string | null>(null);
  const [wasSubmitted, setWasSubmitted] = useState(false);
  usePageTitle(`Pay with ${provider.name}`);

  const isDemoAccount = account === provider.demoAccount;
  const maskedAccount = maskMobile(account);

  function handleAccountSubmit(event: FormEvent) {
    event.preventDefault();
    setWasSubmitted(true);
    if (isDemoAccount) setStep('otp');
  }

  return (
    <GatewayLayout
      accent={provider.color}
      header={
        <MethodPageHeader
          methodId={provider.id}
          title={`Pay with ${provider.name}`}
          backTo={categoryPath('mobile')}
        />
      }
    >
      <GatewayPanel>
        <StepProgress step={STEPS.indexOf(step) + 1} total={STEPS.length} />

        <div key={step} className="mt-5 animate-enter">
          {step === 'account' && (
            <form noValidate onSubmit={handleAccountSubmit} className="space-y-3">
              <SoftField
                uid={uid}
                id="account"
                label={`${provider.name} account number`}
                icon={<Smartphone className="size-5" strokeWidth={1.75} />}
                value={account}
                valid={isDemoAccount}
                error={`Use the demo number ${provider.demoAccount}. Do not enter a real number.`}
                forceError={wasSubmitted}
                onChange={(value) => setAccount(digitsOnly(value).slice(0, 11))}
                focused={focused}
                setFocused={setFocused}
                inputProps={{ name: 'demo-account', inputMode: 'numeric' }}
              />
              <DemoHint actionLabel="Fill number" onAction={() => setAccount(provider.demoAccount)}>
                Demo number: <strong className="tabular-nums">{provider.demoAccount}</strong>
              </DemoHint>
              <Button type="submit" className="w-full">
                Continue
              </Button>
            </form>
          )}

          {step === 'otp' && (
            <OtpStep title="Enter the code" onVerified={() => setStep('confirm')}>
              A real gateway would send a code to{' '}
              <span className="font-semibold whitespace-nowrap text-ink">{maskedAccount}</span>.
            </OtpStep>
          )}

          {step === 'confirm' && (
            <>
              <h2 className="text-xl font-semibold">Confirm payment</h2>
              <DetailList
                className="mt-1 mb-4"
                items={[
                  { label: 'From', value: `${provider.name} ${maskedAccount}` },
                  { label: 'Pay to', value: transaction.merchantName },
                  { label: 'Amount', value: formatBDT(transaction.amount) },
                ]}
              />
              <SlideToPay
                label="Slide to pay"
                onConfirm={() =>
                  submitPayment({
                    category: 'mobile',
                    methodId: provider.id,
                    label: provider.name,
                    detail: maskedAccount,
                  })
                }
              />
            </>
          )}
        </div>

        {step !== 'account' && (
          <div className="mt-1 text-center">
            <Button variant="quiet" onClick={() => setStep('account')}>
              Change number
            </Button>
          </div>
        )}
      </GatewayPanel>
    </GatewayLayout>
  );
}
