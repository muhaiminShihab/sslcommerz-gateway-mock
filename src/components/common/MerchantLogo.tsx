import type { Merchant } from '@/types';

export function MerchantLogo({ merchant, className = '' }: { merchant: Merchant; className?: string }) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: merchant.accent }}
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${className}`}
    >
      {merchant.initials}
    </span>
  );
}
