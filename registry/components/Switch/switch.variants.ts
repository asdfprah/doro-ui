import { tv } from 'tailwind-variants'

export const switchVariants = tv({
  slots: {
    root: 'group/switch inline-flex items-center gap-2 text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50',
    control: 'relative inline-flex shrink-0',
    input: [
      'peer size-full cursor-pointer appearance-none rounded-full border border-muted-foreground bg-muted-foreground',
      'checked:border-(--sw-edge) checked:bg-(--sw)',
      'transition-[background-color,border-color] duration-200 ease-out motion-reduce:transition-none',
      'outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'aria-invalid:border-danger disabled:cursor-not-allowed',
    ],
    thumb: [
      'pointer-events-none absolute start-0.5 top-1/2 -translate-y-1/2 rounded-full bg-background shadow-sm',
      'peer-checked:bg-(--sw-fg)',
      'transition-[translate,width,background-color] duration-200 ease-out motion-reduce:transition-none',
    ],
    text: 'cursor-pointer select-none group-data-disabled/switch:cursor-not-allowed',
  },
  variants: {
    color: {
      primary: {
        root: '[--sw:var(--color-primary)] [--sw-fg:var(--color-primary-foreground)] [--sw-edge:var(--color-primary-700)] dark:[--sw-edge:var(--color-primary-300)]',
      },
      secondary: {
        root: '[--sw:var(--color-secondary)] [--sw-fg:var(--color-secondary-foreground)] [--sw-edge:var(--color-secondary-800)] dark:[--sw-edge:var(--color-secondary-300)]',
      },
      accent: {
        root: '[--sw:var(--color-accent)] [--sw-fg:var(--color-accent-foreground)] [--sw-edge:var(--color-accent-700)] dark:[--sw-edge:var(--color-accent-300)]',
      },
      danger: {
        root: '[--sw:var(--color-danger)] [--sw-fg:var(--color-danger-foreground)] [--sw-edge:var(--color-danger-700)] dark:[--sw-edge:var(--color-danger-300)]',
      },
      success: {
        root: '[--sw:var(--color-success)] [--sw-fg:var(--color-success-foreground)] [--sw-edge:var(--color-success-800)] dark:[--sw-edge:var(--color-success-300)]',
      },
      neutral: {
        root: '[--sw:var(--color-foreground)] [--sw-fg:var(--color-background)] [--sw-edge:var(--color-foreground)]',
      },
    },
    size: {
      sm: {
        control: 'h-4 w-7',
        thumb:
          'size-3 peer-checked:translate-x-3 rtl:peer-checked:-translate-x-3 peer-active:w-3.5 peer-checked:peer-active:translate-x-2.5 rtl:peer-checked:peer-active:-translate-x-2.5',
        text: 'text-sm',
      },
      md: {
        control: 'h-5 w-9',
        thumb:
          'size-4 peer-checked:translate-x-4 rtl:peer-checked:-translate-x-4 peer-active:w-5 peer-checked:peer-active:translate-x-3 rtl:peer-checked:peer-active:-translate-x-3',
        text: 'text-sm',
      },
      lg: {
        control: 'h-6 w-11',
        thumb:
          'size-5 peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5 peer-active:w-6 peer-checked:peer-active:translate-x-4 rtl:peer-checked:peer-active:-translate-x-4',
        text: 'text-base',
      },
    },
  },
  defaultVariants: {
    color: 'primary',
    size: 'md',
  },
})
