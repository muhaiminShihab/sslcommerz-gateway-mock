import { useNavigate } from 'react-router';
import type { PaymentSelection } from '@/types';
import { ROUTES } from '@/utils/routes';
import { usePayment } from './usePayment';
import { useSandbox } from './useSandbox';

/** Sends a card or EMI payment to the 3-D Secure step, or straight to processing. */
export function useCardCheckout(): (selection: PaymentSelection) => void {
  const navigate = useNavigate();
  const { chooseMethod, submitPayment } = usePayment();
  const { settings } = useSandbox();

  return (selection) => {
    if (settings.requireVerification) {
      chooseMethod(selection);
      navigate(ROUTES.verify);
    } else {
      submitPayment(selection);
    }
  };
}
