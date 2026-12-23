import type { AnchorHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

type LinkButtonVariant = 'light' | 'outline' | 'brand';

const VARIANTS: Record<LinkButtonVariant, string> = {
  light: 'bg-white text-brand hover:bg-brand-soft focus-visible:outline-white',
  outline: 'text-white ring-1 ring-inset ring-white/60 hover:bg-white/12 focus-visible:outline-white',
  brand: 'bg-brand text-white hover:brightness-90',
};

interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant: LinkButtonVariant;
}

export function LinkButton({ variant, className, ...props }: LinkButtonProps) {
  return (
    <a
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 font-semibold transition duration-150 active:scale-[0.98]',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
