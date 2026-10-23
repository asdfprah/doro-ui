import { tv } from 'tailwind-variants'

export const paginationVariants = tv({
  slots: {
    root: '@container w-full',
    list: 'flex flex-wrap items-center justify-center gap-1',
    pages: 'hidden items-center gap-1 @md:flex',
    compact: 'px-2 text-sm text-muted-foreground @md:hidden',
    item: 'px-0',
    ellipsis: 'inline-flex select-none items-end justify-center text-muted-foreground',
  },
  variants: {
    size: {
      sm: { item: 'w-auto min-w-8', ellipsis: 'h-8 min-w-6' },
      md: { item: 'w-auto min-w-10', ellipsis: 'h-10 min-w-8' },
      lg: { item: 'w-auto min-w-12', ellipsis: 'h-12 min-w-10' },
    },
  },
  defaultVariants: {
    size: 'md',
  },
})
