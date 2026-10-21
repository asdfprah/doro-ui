import { tv } from 'tailwind-variants'
import { fieldStyles } from '@doro/lib/field-styles'

export const inputVariants = tv({
  slots: {
    root: [...fieldStyles, 'group/input flex w-full cursor-text items-center gap-2'],
    input: [
      'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed',
      '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-search-cancel-button]:appearance-none',
    ],
    affix: 'flex shrink-0 items-center gap-1 text-muted-foreground',
  },
  variants: {
    size: {
      sm: { root: 'h-8 px-2.5 text-sm' },
      md: { root: 'h-10 px-3 text-sm' },
      lg: { root: 'h-12 px-4 text-base' },
    },
  },
  defaultVariants: {
    size: 'md',
  },
})
