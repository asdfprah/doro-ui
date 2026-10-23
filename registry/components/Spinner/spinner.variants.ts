import { tv } from 'tailwind-variants'

export const spinnerVariants = tv({
  slots: {
    root: 'inline-flex shrink-0 items-center justify-center',
    icon: 'animate-spin motion-reduce:[animation-duration:1.5s]',
    track: 'opacity-25',
    indicator: 'opacity-90',
  },
  variants: {
    size: {
      sm: { icon: 'size-3.5' },
      md: { icon: 'size-4' },
      lg: { icon: 'size-5' },
    },
  },
  defaultVariants: {
    size: 'md',
  },
})
