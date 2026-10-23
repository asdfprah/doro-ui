import { tv } from 'tailwind-variants'

export const buttonGroupVariants = tv({
  base: 'inline-flex isolate *:focus-visible:z-10',
  variants: {
    orientation: {
      horizontal: [
        'flex-row',
        '*:not-first:rounded-s-none *:not-last:rounded-e-none *:not-first:-ms-px',
        '*:data-[variant=solid]:not-first:border-s-current/25',
      ],
      vertical: [
        'flex-col',
        '*:not-first:rounded-t-none *:not-last:rounded-b-none *:not-first:-mt-px',
        '*:data-[variant=solid]:not-first:border-t-current/25',
      ],
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
})
