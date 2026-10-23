import { tv } from 'tailwind-variants'

export const dropdownMenuVariants = tv({
  slots: {
    content: 'min-w-44 p-1',
    item: [
      'flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-start text-sm outline-none',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50',
    ],
    separator: '-mx-1 my-1 h-px bg-border',
    label: 'px-2 py-1.5 text-xs font-medium text-muted-foreground',
    group: 'flex flex-col',
  },
  variants: {
    color: {
      default: { item: 'text-foreground focus:bg-muted' },
      danger: { item: 'text-danger-700 focus:bg-danger/10 dark:text-danger-300' },
    },
  },
  defaultVariants: {
    color: 'default',
  },
})
