import { tv } from 'tailwind-variants'

export const modalVariants = tv({
  slots: {
    dialog: [
      'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col overflow-hidden p-0 open:flex',
      'rounded-lg border border-border bg-background text-foreground shadow-xl outline-none',
      'scale-95 opacity-0 transition-[opacity,scale] duration-200 ease-out data-[state=open]:scale-100 data-[state=open]:opacity-100',
      'backdrop:bg-overlay backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-200 data-[state=open]:backdrop:opacity-100',
      'motion-reduce:transition-none motion-reduce:backdrop:transition-none',
    ],
    header: 'flex shrink-0 items-start gap-4 px-6 pt-6 pb-2',
    title: 'flex min-w-0 flex-1 flex-col gap-1',
    close: [
      '-me-2 -mt-1 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors',
      'hover:bg-muted hover:text-foreground',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus',
    ],
    body: 'min-h-0 flex-1 overflow-y-auto px-6 py-2',
    footer: 'flex shrink-0 flex-wrap items-center justify-end gap-2 px-6 pt-2 pb-6',
  },
  variants: {
    size: {
      sm: { dialog: 'max-w-sm' },
      md: { dialog: 'max-w-lg' },
      lg: { dialog: 'max-w-2xl' },
      xl: { dialog: 'max-w-4xl' },
      full: { dialog: 'h-[calc(100dvh-2rem)] max-w-none' },
    },
  },
  defaultVariants: {
    size: 'md',
  },
})
