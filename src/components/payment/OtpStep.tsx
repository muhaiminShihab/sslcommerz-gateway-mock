import type { ReactNode } from 'react';
import { DemoHint } from '@/components/common/DemoHint';
import { OtpCode } from '@/components/motion-brew/otp-code';
import { DEMO_OTPS, OTP_LENGTH, OTP_RESEND_SECONDS } from '@/data/sandbox';

interface OtpStepProps {
  title: string;
  children: ReactNode;
  onVerified: () => void;
}

/** The code boxes check themselves on the last digit, so there is no submit button. */
export function OtpStep({ title, children, onVerified }: OtpStepProps) {
  return (
    <OtpCode
      title={title}
      subtitle={children}
      length={OTP_LENGTH}
      resendAfter={OTP_RESEND_SECONDS}
      errorText={`That code is wrong. The demo OTP is ${DEMO_OTPS[0]}.`}
      resentText="Demo code sent again"
      verify={(code) => DEMO_OTPS.includes(code)}
      onVerified={onVerified}
      hint={(enter) => (
        <DemoHint actionLabel="Fill OTP" onAction={() => enter(DEMO_OTPS[0])}>
          No SMS is sent. The demo OTP is <strong>{DEMO_OTPS[0]}</strong>.
        </DemoHint>
      )}
    />
  );
}
