import { tv } from 'tailwind-variants'

export const sideSheetVariants = tv({
  slots: {
    dialog: [
      'fixed inset-y-0 z-40 m-0 h-dvh max-h-dvh max-w-[calc(100%-3rem)] flex-col overflow-hidden p-0 open:flex',
      'border-border bg-background text-foreground shadow-xl outline-none',
      'transition-[translate] duration-250 ease-out data-[state=open]:translate-x-0',
      'backdrop:bg-overlay backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-250 data-[state=open]:backdrop:opacity-100',
      'motion-reduce:transition-none motion-reduce:backdrop:transition-none',
    ],
    header: 'flex shrink-0 items-start gap-4 border-b border-border px-6 py-4',
    title: 'flex min-w-0 flex-1 flex-col gap-1',
    close: [
      '-me-2 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors',
      'hover:bg-muted hover:text-foreground',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus',
    ],
    body: 'min-h-0 flex-1 overflow-y-auto px-6 py-4',
    footer:
      'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4',
  },
  variants: {
    side: {
      start: {
        dialog:
          'start-0 end-auto border-e -translate-x-full rtl:translate-x-full rtl:data-[state=open]:translate-x-0',
      },
      end: {
        dialog:
          'start-auto end-0 border-s translate-x-full rtl:-translate-x-full rtl:data-[state=open]:translate-x-0',
      },
    },
    width: {
      sm: { dialog: 'w-80' },
      md: { dialog: 'w-96' },
      lg: { dialog: 'w-[32rem]' },
      xl: { dialog: 'w-[40rem]' },
      full: { dialog: 'w-full max-w-none' },
      custom: { dialog: 'w-(--side-sheet-width)' },
    },
  },
  defaultVariants: {
    side: 'start',
    width: 'md',
  },
})
