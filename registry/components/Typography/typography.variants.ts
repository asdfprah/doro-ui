import { tv } from 'tailwind-variants'

export const titleVariants = tv({
  base: 'font-semibold tracking-tight text-foreground text-balance',
  variants: {
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
    },
  },
})

export const textVariants = tv({
  base: 'text-pretty',
  variants: {
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    },
    tone: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'default',
  },
})

export const labelVariants = tv({
  slots: {
    root: 'font-medium text-foreground',
    required: 'ms-0.5 text-danger-700 dark:text-danger-300',
  },
  variants: {
    size: {
      sm: { root: 'text-sm' },
      md: { root: 'text-base' },
    },
  },
  defaultVariants: {
    size: 'sm',
  },
})
