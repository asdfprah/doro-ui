import { tv } from 'tailwind-variants'

export const formFieldVariants = tv({
  slots: {
    root: 'group/field grid gap-1.5',
    label: 'text-sm font-medium text-foreground group-data-disabled/field:opacity-50',
    required: 'ms-0.5 text-danger-700 dark:text-danger-300',
    description: 'text-sm text-muted-foreground group-data-disabled/field:opacity-50',
    error: 'text-sm text-danger-700 dark:text-danger-300',
  },
})
