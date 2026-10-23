import { tv } from 'tailwind-variants'

export const buttonVariants = tv({
  base: [
    'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap',
    'rounded-md border border-transparent font-medium transition-[color,background-color,border-color,opacity]',
    'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50',
    'aria-busy:cursor-progress aria-busy:opacity-80 aria-busy:saturate-75',
  ],
  variants: {
    color: {
      primary:
        '[--btn:var(--color-primary)] [--btn-fg:var(--color-primary-foreground)] [--btn-text:var(--color-primary-700)] dark:[--btn-text:var(--color-primary-300)]',
      secondary:
        '[--btn:var(--color-secondary)] [--btn-fg:var(--color-secondary-foreground)] [--btn-text:var(--color-secondary-800)] dark:[--btn-text:var(--color-secondary-300)]',
      accent:
        '[--btn:var(--color-accent)] [--btn-fg:var(--color-accent-foreground)] [--btn-text:var(--color-accent-700)] dark:[--btn-text:var(--color-accent-300)]',
      danger:
        '[--btn:var(--color-danger)] [--btn-fg:var(--color-danger-foreground)] [--btn-text:var(--color-danger-700)] dark:[--btn-text:var(--color-danger-300)]',
      success:
        '[--btn:var(--color-success)] [--btn-fg:var(--color-success-foreground)] [--btn-text:var(--color-success-800)] dark:[--btn-text:var(--color-success-300)]',
      neutral:
        '[--btn:var(--color-foreground)] [--btn-fg:var(--color-background)] [--btn-text:var(--color-foreground)]',
    },
    variant: {
      solid: 'bg-(--btn) text-(--btn-fg) not-aria-disabled:hover:bg-(--btn)/85',
      outline:
        'border-(--btn)/60 text-(--btn-text) not-aria-disabled:hover:border-(--btn) not-aria-disabled:hover:bg-(--btn)/10',
      soft: 'bg-(--btn)/12 text-(--btn-text) not-aria-disabled:hover:bg-(--btn)/20',
      ghost: 'text-(--btn-text) not-aria-disabled:hover:bg-(--btn)/10',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
      icon: 'size-10 p-0',
    },
  },
  defaultVariants: {
    color: 'primary',
    variant: 'solid',
    size: 'md',
  },
})
