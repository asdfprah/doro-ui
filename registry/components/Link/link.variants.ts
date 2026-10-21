import { tv } from 'tailwind-variants'

export const linkVariants = tv({
  slots: {
    root: [
      'rounded-sm font-medium text-(--link) decoration-1 underline-offset-4 transition-[text-decoration-thickness,color]',
      'hover:decoration-2 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:no-underline',
    ],
    icon: 'ms-0.5 inline size-3.5 align-[-0.125em]',
  },
  variants: {
    color: {
      primary: { root: '[--link:var(--color-primary-700)] dark:[--link:var(--color-primary-300)]' },
      secondary: {
        root: '[--link:var(--color-secondary-800)] dark:[--link:var(--color-secondary-300)]',
      },
      accent: { root: '[--link:var(--color-accent-700)] dark:[--link:var(--color-accent-300)]' },
      danger: { root: '[--link:var(--color-danger-700)] dark:[--link:var(--color-danger-300)]' },
      success: {
        root: '[--link:var(--color-success-800)] dark:[--link:var(--color-success-300)]',
      },
      neutral: { root: '[--link:var(--color-foreground)]' },
    },
    underline: {
      always: { root: 'underline' },
      hover: { root: 'no-underline hover:underline' },
      none: { root: 'no-underline' },
    },
  },
  defaultVariants: {
    color: 'primary',
    underline: 'always',
  },
})
