import { tv } from 'tailwind-variants'
import { fieldStyles } from '@doro/lib/field-styles'

export const textareaVariants = tv({
  base: [
    ...fieldStyles,
    'block w-full outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed',
  ],
  variants: {
    size: {
      sm: 'px-2.5 py-1.5 text-sm',
      md: 'px-3 py-2 text-sm',
      lg: 'px-4 py-3 text-base',
    },
    autosize: {
      true: 'resize-none',
      false: 'resize-y',
    },
  },
  defaultVariants: {
    size: 'md',
    autosize: false,
  },
})
