import { tv } from 'tailwind-variants'

export const inputVariants = tv({
  slots: {
    root: [
      'group/input flex w-full cursor-text items-center gap-2 rounded-md border border-input bg-background text-foreground',
      'transition-[border-color,box-shadow] focus-within:border-focus focus-within:ring-3 focus-within:ring-focus/25',
      'data-invalid:border-danger data-invalid:focus-within:ring-danger/25',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted',
    ],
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
