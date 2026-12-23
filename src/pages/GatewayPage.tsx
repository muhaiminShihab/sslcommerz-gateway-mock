import { CalendarClock, CreditCard, Landmark, Smartphone, type LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';
import { useSearchParams } from 'react-router';
import { LiquidTabs } from '@/components/motion-brew/liquid-tabs';
import { BankPanel } from '@/components/payment/BankPanel';
import { CardPanel } from '@/components/payment/CardPanel';
import { EmiPanel } from '@/components/payment/EmiPanel';
import { GatewayHeader } from '@/components/payment/GatewayHeader';
import { MobilePanel } from '@/components/payment/MobilePanel';
import { PAYMENT_CATEGORIES } from '@/data/paymentMethods';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { usePageTitle } from '@/hooks/usePageTitle';
import { GatewayLayout } from '@/layouts/GatewayLayout';
import type { PaymentCategory } from '@/types';

const TAB_PARTS: Record<PaymentCategory, { icon: LucideIcon; Panel: ComponentType }> = {
  card: { icon: CreditCard, Panel: CardPanel },
  mobile: { icon: Smartphone, Panel: MobilePanel },
  bank: { icon: Landmark, Panel: BankPanel },
  emi: { icon: CalendarClock, Panel: EmiPanel },
};

const TABS = PAYMENT_CATEGORIES.map((category) => {
  const { icon, Panel } = TAB_PARTS[category.id];
  return { ...category, icon, content: <Panel /> };
});

export function GatewayPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCheckoutOptions();
  const tabs = TABS.filter((tab) => categories.includes(tab.id));
  const requested = searchParams.get('tab');
  usePageTitle('Choose a payment method');

  return (
    <GatewayLayout header={<GatewayHeader />}>
      <LiquidTabs
        label="Payment methods"
        tabs={tabs}
        value={tabs.find((tab) => tab.id === requested)?.id ?? tabs[0].id}
        onValueChange={(tab) => setSearchParams({ tab }, { replace: true })}
      />
    </GatewayLayout>
  );
}
