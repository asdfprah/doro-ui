import { tv } from 'tailwind-variants'

export const radioGroupVariants = tv({
  base: 'flex',
  variants: {
    orientation: {
      vertical: 'flex-col gap-2',
      horizontal: 'flex-row flex-wrap gap-x-4 gap-y-2',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
})

export const radioVariants = tv({
  slots: {
    root: 'group/radio inline-flex items-start gap-2 text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50',
    control: 'relative inline-flex shrink-0 items-center justify-center',
    input: [
      'peer size-full cursor-pointer appearance-none rounded-full border border-muted-foreground bg-background transition-colors',
      'checked:border-(--rd)',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'aria-invalid:border-danger disabled:cursor-not-allowed',
    ],
    dot: [
      'pointer-events-none absolute size-1/2 scale-0 rounded-full bg-(--rd) peer-checked:scale-100',
      'transition-transform duration-150 ease-out motion-reduce:transition-none',
    ],
    text: 'cursor-pointer select-none group-data-disabled/radio:cursor-not-allowed',
  },
  variants: {
    color: {
      primary: { root: '[--rd:var(--color-primary-700)] dark:[--rd:var(--color-primary-300)]' },
      secondary: {
        root: '[--rd:var(--color-secondary-800)] dark:[--rd:var(--color-secondary-300)]',
      },
      accent: { root: '[--rd:var(--color-accent-700)] dark:[--rd:var(--color-accent-300)]' },
      danger: { root: '[--rd:var(--color-danger-700)] dark:[--rd:var(--color-danger-300)]' },
      success: { root: '[--rd:var(--color-success-800)] dark:[--rd:var(--color-success-300)]' },
      neutral: { root: '[--rd:var(--color-foreground)]' },
    },
    size: {
      sm: { control: 'mt-0.5 size-3.5', text: 'text-sm' },
      md: { control: 'mt-0.5 size-4', text: 'text-sm' },
      lg: { control: 'mt-0.5 size-5', text: 'text-base' },
    },
  },
  defaultVariants: {
    color: 'primary',
    size: 'md',
  },
})
