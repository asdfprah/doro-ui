import { tv } from 'tailwind-variants'

export const chipVariants = tv({
  base: 'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-transparent font-medium leading-none',
  variants: {
    color: {
      primary:
        '[--chip:var(--color-primary)] [--chip-fg:var(--color-primary-foreground)] [--chip-text:var(--color-primary-700)] dark:[--chip-text:var(--color-primary-300)]',
      secondary:
        '[--chip:var(--color-secondary)] [--chip-fg:var(--color-secondary-foreground)] [--chip-text:var(--color-secondary-800)] dark:[--chip-text:var(--color-secondary-300)]',
      accent:
        '[--chip:var(--color-accent)] [--chip-fg:var(--color-accent-foreground)] [--chip-text:var(--color-accent-700)] dark:[--chip-text:var(--color-accent-300)]',
      danger:
        '[--chip:var(--color-danger)] [--chip-fg:var(--color-danger-foreground)] [--chip-text:var(--color-danger-700)] dark:[--chip-text:var(--color-danger-300)]',
      success:
        '[--chip:var(--color-success)] [--chip-fg:var(--color-success-foreground)] [--chip-text:var(--color-success-800)] dark:[--chip-text:var(--color-success-300)]',
      neutral:
        '[--chip:var(--color-foreground)] [--chip-fg:var(--color-background)] [--chip-text:var(--color-foreground)]',
    },
    variant: {
      solid: 'bg-(--chip) text-(--chip-fg)',
      soft: 'bg-(--chip)/12 text-(--chip-text)',
      outline: 'border-(--chip)/60 text-(--chip-text)',
    },
    size: {
      sm: 'h-5 px-2 text-xs',
      md: 'h-6 px-2.5 text-xs',
      lg: 'h-7 px-3 text-sm',
    },
  },
  defaultVariants: {
    color: 'neutral',
    variant: 'soft',
    size: 'md',
  },
})
