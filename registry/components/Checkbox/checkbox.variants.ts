import { tv } from 'tailwind-variants'

export const checkboxVariants = tv({
  slots: {
    root: 'group/checkbox inline-flex items-start gap-2 text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50',
    control: 'relative inline-flex shrink-0 items-center justify-center',
    input: [
      'peer size-full cursor-pointer appearance-none rounded-sm border border-muted-foreground bg-background transition-colors',
      'checked:border-(--cb) checked:bg-(--cb) indeterminate:border-(--cb) indeterminate:bg-(--cb)',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'aria-invalid:border-danger disabled:cursor-not-allowed',
    ],
    check:
      'pointer-events-none absolute inset-0 size-full p-px text-(--cb-fg) opacity-0 peer-[:checked:not(:indeterminate)]:opacity-100',
    dash: 'pointer-events-none absolute inset-0 size-full p-px text-(--cb-fg) opacity-0 peer-indeterminate:opacity-100',
    text: 'cursor-pointer select-none group-data-disabled/checkbox:cursor-not-allowed',
  },
  variants: {
    color: {
      primary: { root: '[--cb:var(--color-primary)] [--cb-fg:var(--color-primary-foreground)]' },
      secondary: {
        root: '[--cb:var(--color-secondary)] [--cb-fg:var(--color-secondary-foreground)]',
      },
      accent: { root: '[--cb:var(--color-accent)] [--cb-fg:var(--color-accent-foreground)]' },
      danger: { root: '[--cb:var(--color-danger)] [--cb-fg:var(--color-danger-foreground)]' },
      success: { root: '[--cb:var(--color-success)] [--cb-fg:var(--color-success-foreground)]' },
      neutral: { root: '[--cb:var(--color-foreground)] [--cb-fg:var(--color-background)]' },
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
