<script setup lang="ts">
/**
 * Action of a dropdown menu. Its content can be anything visual, such as icons, avatars, two
 * lines of text or a keyboard shortcut. Choosing it emits `select` and closes the menu unless
 * the listener calls `preventDefault()`. Hovering it moves the focus, so the pointer and the
 * keyboard share one highlight.
 */
import { cn } from '@doro/lib/cn'
import { useDropdownMenuContext } from './dropdown-menu-context'
import { dropdownMenuVariants } from './dropdown-menu.variants'
import type {
  DropdownMenuItemEmits,
  DropdownMenuItemProps,
  DropdownMenuPartSlots,
  DropdownMenuSelectEvent,
} from './types'

const props = withDefaults(defineProps<DropdownMenuItemProps>(), {
  color: 'default',
  class: undefined,
})

const emit = defineEmits<DropdownMenuItemEmits>()

defineSlots<DropdownMenuPartSlots>()

const menu = useDropdownMenuContext('DropdownMenu.Item')

/**
 * Emits `select` and closes the menu unless the listener keeps it open.
 * @returns {void}
 */
function onClick(): void {
  if (props.disabled) return
  const event: DropdownMenuSelectEvent = {
    defaultPrevented: false,
    /**
     * Keeps the menu open after this selection.
     * @returns {void}
     */
    preventDefault() {
      event.defaultPrevented = true
    },
  }
  emit('select', event)
  if (!event.defaultPrevented) menu.close()
}

/**
 * Focuses the item under the pointer.
 * @param {PointerEvent} event Pointer move event.
 * @returns {void}
 */
function onPointerMove(event: PointerEvent): void {
  if (props.disabled) return
  const item = event.currentTarget as HTMLElement
  if (document.activeElement !== item) item.focus({ preventScroll: true })
}

/**
 * Moves the focus back to the menu when the pointer leaves an item, removing its highlight.
 * @param {PointerEvent} event Pointer leave event.
 * @returns {void}
 */
function onPointerLeave(event: PointerEvent): void {
  const item = event.currentTarget as HTMLElement
  if (document.activeElement === item) {
    item.closest<HTMLElement>('[role="menu"]')?.focus({ preventScroll: true })
  }
}
</script>

<template>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    :aria-disabled="disabled || undefined"
    :data-disabled="disabled || undefined"
    :class="cn(dropdownMenuVariants({ color }).item(), props.class)"
    @click="onClick"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <slot />
  </button>
</template>
