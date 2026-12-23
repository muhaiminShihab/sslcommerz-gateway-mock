import type { PaymentOutcome, SandboxSettings } from '@/types';

/** OTPs accepted by every simulated verification step. */
export const DEMO_OTPS = ['123456', '111111'];

export const OTP_LENGTH = 6;

export const OTP_RESEND_SECONDS = 30;

export const DEFAULT_SANDBOX_SETTINGS: SandboxSettings = {
  outcome: 'success',
  failureReasonId: 'auto',
  delayMs: 2500,
  requireVerification: true,
  isRisky: false,
};

export const OUTCOME_OPTIONS: { value: PaymentOutcome; label: string }[] = [
  { value: 'success', label: 'Success' },
  { value: 'failed', label: 'Failure' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const DELAY_OPTIONS = [
  { value: 500, label: '0.5 seconds' },
  { value: 2500, label: '2.5 seconds' },
  { value: 5000, label: '5 seconds' },
  { value: 10000, label: '10 seconds' },
];
