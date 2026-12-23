import { CARD_BRANDS } from '@/data/cardBrands';
import { useCardCheckout } from '@/hooks/useCardCheckout';
import { useCheckoutOptions } from '@/hooks/useCheckoutOptions';
import { useActiveTransaction } from '@/hooks/usePayment';
import { formatBDT } from '@/utils/format';
import { CardForm } from './CardForm';

const ALL_BRANDS = CARD_BRANDS.map((brand) => brand.id);

export function CardPanel() {
  const { amount } = useActiveTransaction();
  const checkout = useCardCheckout();
  const { allows } = useCheckoutOptions();

  return (
    <CardForm
      acceptedBrands={ALL_BRANDS.filter(allows)}
      submitLabel={`Pay ${formatBDT(amount)}`}
      onSubmit={({ brand, lastFour }) =>
        checkout({
          category: 'card',
          methodId: brand.id,
          label: brand.name,
          detail: `•••• ${lastFour}`,
        })
      }
    />
  );
}
