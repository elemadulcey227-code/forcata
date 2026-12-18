import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
  readonly children: ReactNode;
}

const BASE_CLASSES =
  'focus-ring inline-flex select-none items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-bold leading-none transition-[transform,background-color,border-color,box-shadow,filter,color] duration-200 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-br from-berry to-berry-dark text-white shadow-glow hover:brightness-105',
  secondary:
    'border border-berry/15 bg-white/85 text-ink shadow-soft hover:border-berry/30 hover:bg-white',
  ghost: 'text-muted hover:bg-berry/5 hover:text-ink',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-5 py-2.5 text-sm',
  md: 'min-h-[3.25rem] px-6 py-3.5 text-base sm:min-h-[3.5rem] sm:px-7 sm:text-[1.05rem]',
  lg: 'min-h-[3.5rem] px-7 py-4 text-lg sm:min-h-[3.75rem] sm:px-9 sm:text-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', fullWidth = false, className = '', type = 'button', children, ...rest },
  ref,
) {
  const classes = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button ref={ref} type={type} className={classes} {...rest}>
      {children}
    </button>
  );
});
