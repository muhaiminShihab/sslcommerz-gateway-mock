import type { PaymentOutcome } from './payment';

export interface SandboxSettings {
  outcome: PaymentOutcome;
  /** A failure reason id, or 'auto' to pick one that fits the payment method. */
  failureReasonId: string;
  delayMs: number;
  /** Show the 3-D Secure style step for card and EMI payments. */
  requireVerification: boolean;
  /** Report a successful API payment with risk_level 1, so the merchant's hold logic can be tested. */
  isRisky: boolean;
}
