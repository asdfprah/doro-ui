# Composables

The behavior behind the components, available on its own for your own components. Each one is
copied with the components that need it; add it alone with the item named below.

## useFormField

Connects a control to the [FormField](../components/form-field) around it: the id the label
points to, the ids for `aria-describedby`, and the invalid, disabled and required states. It
returns `null` outside a field.

```sh
npx doro-ui add use-form-field
```

```vue
<script setup lang="ts">
import { useFormField } from '@/composables/useFormField'

const field = useFormField()
</script>

<template>
  <input
    :id="field?.state.value.controlId"
    :aria-describedby="field?.state.value.describedBy"
    :aria-invalid="field?.state.value.invalid || undefined"
    :disabled="field?.state.value.disabled"
    :required="field?.state.value.required"
  />
</template>
```

A control made of several elements, such as a group of checkboxes, calls `field.markAsGroup()`
so the label names it with `aria-labelledby` (`state.labelId`) instead of `for`.

## useMask

Applies a [mask](./mask) to a native input as the user types, pastes or deletes, keeping the
caret in place. See the [mask page](./mask#usemask-input-mask) for its helpers.

```sh
npx doro-ui add mask
```

## useAutosize

Makes a textarea grow and shrink with its content between a minimum and a maximum number of
rows, showing a scrollbar only past the maximum. It is copied with the
[Textarea](../components/textarea).

```sh
npx doro-ui add textarea
```

```ts
import { useTemplateRef, watch } from 'vue'
import { useAutosize } from '@/composables/useAutosize'

const textarea = useTemplateRef<HTMLTextAreaElement>('textarea')
const resize = useAutosize(textarea, { enabled: true, minRows: 2, maxRows: 8 })

watch(text, resize, { flush: 'post' })
```

It recalculates when the options or the textarea width change; call the returned function after
the content changes.

## useScrollLock

Stops the page from scrolling while a condition is true, replacing the hidden scrollbar with
padding so the layout does not shift. Several locks can be active at once, e.g. for nested
dialogs; the page scrolls again when the last one is released.

```sh
npx doro-ui add use-scroll-lock
```

```ts
import { lockScroll, useScrollLock } from '@/composables/useScrollLock'

useScrollLock(() => menuOpen.value)

const release = lockScroll()
release()
```

`useScrollLock` releases the lock when the condition becomes false or the component unmounts.
`lockScroll` is the imperative version; calling its release function more than once has no
effect.

## useDialog

Drives a native `<dialog>` from an open model, as [Modal](../components/modal),
[SideSheet](../components/side-sheet) and [BottomSheet](../components/bottom-sheet) do: it
mounts the element, shows it as modal or non-modal, runs the enter and leave animations through
`data-state`, locks the scroll while modal, handles Escape and backdrop clicks, and unmounts the
content once closed.

```sh
npx doro-ui add use-dialog
```

```vue
<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useDialog } from '@/composables/useDialog'

const open = defineModel<boolean>('open', { default: false })
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

const { rendered, state, labelledBy, listeners } = useDialog(dialog, open, {
  modal: true,
  onClose: (reason) => console.log('closed with', reason),
})
</script>

<template>
  <dialog
    v-if="rendered"
    ref="dialog"
    :data-state="state"
    :aria-labelledby="labelledBy"
    class="opacity-0 transition-opacity data-[state=open]:opacity-100"
    v-on="listeners"
  >
    <slot />
  </dialog>
</template>
```

| Option            | Description                                                                           |
| ----------------- | ------------------------------------------------------------------------------------- |
| `modal`           | Shows it as modal, with backdrop, inert page and scroll lock; `true` by default.      |
| `closeOnBackdrop` | Closes on clicks outside the dialog box when modal; `true` by default.                |
| `closeOnEscape`   | Closes with Escape; `true` by default.                                                |
| `closeLabel`      | Text of the close button of the header; `Close` by default.                           |
| `onClose`         | Called with `escape`, `backdrop`, `button` or `drag` when the user closes the dialog. |
| `onClosed`        | Called once the dialog finished closing and its content was unmounted.                |

Besides `rendered`, `state`, `labelledBy` and `listeners`, it returns `requestClose(reason)` to
close on behalf of the user, as BottomSheet does after a drag. Sections inside the dialog read
its context with `useDialogContext`.

## useFloating

Keeps a floating element next to a reference element, or a point such as the pointer, with
`position: fixed`. It flips to the opposite side when there is no room, shifts to stay inside
the viewport and follows the reference through page and container scrolling. It is what
[Popover](../components/popover) builds on.

```sh
npx doro-ui add use-floating
```

```vue
<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useFloating } from '@/composables/useFloating'

const open = ref(false)
const button = useTemplateRef<HTMLButtonElement>('button')
const tooltip = useTemplateRef<HTMLElement>('tooltip')

const { styles, side } = useFloating(button, tooltip, { open, placement: 'top', offset: 8 })
</script>

<template>
  <button ref="button" @mouseenter="open = true" @mouseleave="open = false">Hover me</button>
  <div v-if="open" ref="tooltip" role="tooltip" :style="styles" :data-side="side">Hello</div>
</template>
```

| Option                | Description                                                                          |
| --------------------- | ------------------------------------------------------------------------------------ |
| `open`                | Whether the floating element is shown; positions are only tracked while it is.       |
| `placement`           | Preferred side and alignment, e.g. `top` or `bottom-end`; `bottom-start` by default. |
| `offset`              | Gap to the reference in pixels; `4` by default.                                      |
| `padding`             | Minimum distance to the viewport edges in pixels; `8` by default.                    |
| `matchReferenceWidth` | Gives the floating element the width of the reference.                               |

It returns `styles` for the floating element, the `side` actually used and `update()` to
recalculate immediately. `computePosition` is the pure calculation behind it.

## useTiming

`useDebounceFn`, `useThrottleFn` and `useDebouncedRef`: debounce and throttle that accept a
reactive wait and cancel pending calls when the component unmounts. See [timing](./timing).

```sh
npx doro-ui add timing
```
