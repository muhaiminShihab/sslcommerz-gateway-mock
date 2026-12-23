import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'soft' | 'quiet';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-(--accent) text-white hover:brightness-90',
  soft: 'bg-soft text-ink hover:bg-soft-deep',
  quiet: 'min-h-11 px-3 text-sm text-(--accent) underline-offset-4 hover:underline',
};

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-14 items-center justify-center gap-2 rounded-lg px-6 text-base font-semibold transition duration-150 active:scale-[0.98] disabled:opacity-50',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
