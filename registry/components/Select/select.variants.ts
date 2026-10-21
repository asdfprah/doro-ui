import { tv } from 'tailwind-variants'
import { fieldStyles } from '@doro/lib/field-styles'

export const selectVariants = tv({
  slots: {
    field: [...fieldStyles, 'group/select flex w-full cursor-pointer items-center gap-2'],
    control: 'flex min-w-0 flex-1 items-center gap-1 truncate text-start outline-none',
    placeholder: 'truncate text-muted-foreground',
    input:
      'h-full min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:appearance-none',
    chips: 'flex min-w-0 flex-1 flex-wrap items-center gap-1',
    chipRemove: [
      '-me-1 inline-flex size-4 cursor-pointer items-center justify-center rounded-full',
      'hover:bg-foreground/10 outline-none focus-visible:ring-2 focus-visible:ring-focus',
    ],
    affix: 'flex shrink-0 items-center gap-1 text-muted-foreground',
    clear: [
      'inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground',
      'hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
    ],
    chevron:
      'pointer-events-none size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-open/select:rotate-180 motion-reduce:transition-none',
    listbox: 'p-1',
    option: [
      'flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground',
      'data-active:bg-muted aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
    ],
    check: 'ms-auto size-4 shrink-0 text-primary-700 dark:text-primary-300',
    status: 'flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground',
  },
  variants: {
    size: {
      sm: { field: 'min-h-8 px-2.5 py-0.5 text-sm' },
      md: { field: 'min-h-10 px-3 py-1 text-sm' },
      lg: { field: 'min-h-12 px-4 py-1.5 text-base' },
    },
  },
  defaultVariants: {
    size: 'md',
  },
})
