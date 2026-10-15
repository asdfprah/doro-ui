import { tv } from 'tailwind-variants'

export const checkboxGroupVariants = tv({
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
