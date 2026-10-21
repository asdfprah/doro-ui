import { tv } from 'tailwind-variants'

export const popoverVariants = tv({
  base: [
    'inset-auto z-50 m-0 overflow-auto rounded-md border border-border bg-background p-4 text-foreground shadow-lg outline-none',
    'opacity-0 transition-[opacity,translate] duration-150 ease-out data-[state=open]:opacity-100',
    'data-[state=closed]:data-[side=bottom]:-translate-y-1 data-[state=closed]:data-[side=top]:translate-y-1',
    'data-[state=closed]:data-[side=left]:translate-x-1 data-[state=closed]:data-[side=right]:-translate-x-1',
    'motion-reduce:transition-none',
  ],
})
