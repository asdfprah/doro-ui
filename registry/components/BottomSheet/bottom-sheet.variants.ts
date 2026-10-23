import { tv } from 'tailwind-variants'

export const bottomSheetVariants = tv({
  slots: {
    dialog: [
      'fixed inset-x-0 top-auto bottom-0 z-40 m-0 max-h-[90dvh] w-full max-w-none flex-col overflow-hidden p-0 open:flex',
      'rounded-t-xl border-t border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground shadow-xl outline-none',
      'translate-y-full transition-[translate] duration-250 ease-out data-[state=open]:translate-y-0',
      'backdrop:bg-overlay backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-250 data-[state=open]:backdrop:opacity-100',
      'motion-reduce:transition-none motion-reduce:backdrop:transition-none',
    ],
    handle: 'flex shrink-0 cursor-grab touch-none justify-center pt-3 pb-1 active:cursor-grabbing',
    bar: 'h-1.5 w-10 rounded-full bg-muted-foreground/40',
    header: 'flex shrink-0 touch-none items-start gap-4 px-6 pt-2 pb-4',
    title: 'flex min-w-0 flex-1 flex-col gap-1',
    close: [
      '-me-2 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors',
      'hover:bg-muted hover:text-foreground',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus',
    ],
    body: 'min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-2',
    footer:
      'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4',
  },
})
