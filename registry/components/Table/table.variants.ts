import { tv } from 'tailwind-variants'

export const tableVariants = tv({
  slots: {
    container: 'relative w-full overflow-auto contain-inline-size rounded-lg border border-border',
    table: 'w-full border-separate border-spacing-0 text-sm text-foreground',
    caption: 'px-4 py-3 text-left text-sm text-muted-foreground',
    header: 'text-left align-middle',
    data: 'align-middle',
  },
  variants: {
    size: {
      sm: { header: 'px-3 py-1.5', data: 'px-3 py-1.5' },
      md: { header: 'px-4 py-2.5', data: 'px-4 py-2.5' },
      lg: { header: 'px-4 py-3.5', data: 'px-4 py-3.5' },
    },
    section: {
      head: {
        header:
          'border-b border-border bg-muted font-medium whitespace-nowrap text-muted-foreground',
        data: 'border-b border-border bg-muted text-muted-foreground',
      },
      body: {
        header: 'border-b border-border font-medium [tr:last-child>&]:border-b-0',
        data: 'border-b border-border [tr:last-child>&]:border-b-0',
      },
      foot: {
        header: 'border-t border-border bg-muted/50 font-medium',
        data: 'border-t border-border bg-muted/50 font-medium',
      },
    },
    sticky: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    {
      section: 'head',
      sticky: true,
      class: { header: 'sticky top-0 z-10', data: 'sticky top-0 z-10' },
    },
  ],
  defaultVariants: {
    size: 'md',
    section: 'body',
    sticky: false,
  },
})
