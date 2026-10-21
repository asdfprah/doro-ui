<script setup lang="ts">
/**
 * Menu of actions built on the Popover. It opens next to its trigger, or at the pointer as a
 * context menu, and follows the WAI-ARIA menu button pattern: arrow keys, Home and End move
 * between items, typing jumps to the item that starts with those letters, Escape closes and
 * returns to the trigger, and choosing an item closes the menu. Compose it with
 * `DropdownMenu.Item`, `DropdownMenu.Separator`, `DropdownMenu.Label` and `DropdownMenu.Group`.
 */
import { provide, useAttrs, useId, useTemplateRef } from 'vue'
import Popover from '@doro/components/Popover/Popover.vue'
import { cn } from '@doro/lib/cn'
import { dropdownMenuKey } from './dropdown-menu-context'
import { dropdownMenuVariants } from './dropdown-menu.variants'
import type { PopoverTriggerProps } from '@doro/components/Popover/types'
import type { DropdownMenuEmits, DropdownMenuProps, DropdownMenuSlots } from './types'

defineOptions({ inheritAttrs: false })

const TYPEAHEAD_RESET_MS = 500

const props = withDefaults(defineProps<DropdownMenuProps>(), {
  trigger: 'click',
  placement: 'bottom-start',
  offset: 4,
  closeOnOutsideClick: true,
  closeOnEscape: true,
  class: undefined,
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<DropdownMenuEmits>()

defineSlots<DropdownMenuSlots>()

const attrs = useAttrs()
const menuId = useId()
const popover = useTemplateRef<InstanceType<typeof Popover>>('popover')
const styles = dropdownMenuVariants()

let initialItem: 'first' | 'last' = 'first'
let typed = ''
let typedTimer: ReturnType<typeof setTimeout> | undefined

/**
 * Lists the items that can receive the focus, in order.
 * @returns {HTMLElement[]} Enabled items of the open menu.
 */
function items(): HTMLElement[] {
  const menu = document.getElementById(menuId)
  return menu
    ? [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')]
    : []
}

/**
 * Focuses the first or last item once the menu is shown, or the menu itself when it is empty.
 * @returns {void}
 */
function onOpen(): void {
  const list = items()
  const target = initialItem === 'last' ? list.at(-1) : list[0]
  ;(target ?? document.getElementById(menuId))?.focus()
  initialItem = 'first'
}

/**
 * Opens the menu from the trigger with the arrow keys, focusing the first or last item.
 * @param {KeyboardEvent} event Keydown event on the trigger.
 * @returns {void}
 */
function onTriggerKeydown(event: KeyboardEvent): void {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  initialItem = event.key === 'ArrowUp' ? 'last' : 'first'
  if (open.value) onOpen()
  else open.value = true
}

/**
 * Moves the focus to the next item whose text starts with the letters typed so far.
 * @param {string} key Printable key just typed.
 * @param {HTMLElement[]} list Enabled items.
 * @param {number} current Index of the focused item.
 * @returns {void}
 */
function typeahead(key: string, list: HTMLElement[], current: number): void {
  typed += key.toLowerCase()
  clearTimeout(typedTimer)
  typedTimer = setTimeout(() => {
    typed = ''
  }, TYPEAHEAD_RESET_MS)
  const ordered = [...list.slice(current + 1), ...list.slice(0, current + 1)]
  const match = ordered.find((item) =>
    (item.textContent ?? '').trim().toLowerCase().startsWith(typed),
  )
  match?.focus()
}

/**
 * Handles the keyboard inside the menu: arrows, Home, End and typeahead.
 * @param {KeyboardEvent} event Keydown event on the menu.
 * @returns {void}
 */
function onMenuKeydown(event: KeyboardEvent): void {
  const list = items()
  if (!list.length) return
  const current = list.indexOf(document.activeElement as HTMLElement)
  const moves: Record<string, () => HTMLElement | undefined> = {
    /**
     * Next item, wrapping to the first.
     * @returns {HTMLElement | undefined} Item to focus.
     */
    ArrowDown: () => list[(current + 1) % list.length],
    /**
     * Previous item, wrapping to the last.
     * @returns {HTMLElement | undefined} Item to focus.
     */
    ArrowUp: () => list[(current - 1 + list.length) % list.length],
    /**
     * First item.
     * @returns {HTMLElement | undefined} Item to focus.
     */
    Home: () => list[0],
    /**
     * Last item.
     * @returns {HTMLElement | undefined} Item to focus.
     */
    End: () => list.at(-1),
  }
  const move = moves[event.key]
  if (move) {
    event.preventDefault()
    move()?.focus()
  } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    typeahead(event.key, list, current)
  }
}

/**
 * Adds the arrow-key handling to the trigger props in `click` mode.
 * @param {PopoverTriggerProps} triggerProps Props from the popover.
 * @returns {PopoverTriggerProps} Props to bind on the trigger.
 */
function withKeyboard(triggerProps: PopoverTriggerProps): PopoverTriggerProps {
  if (props.trigger !== 'click') return triggerProps
  return {
    ...triggerProps,
    /**
     * Runs the trigger's own keyboard handling and then opens the menu with the arrow keys.
     * @param {KeyboardEvent} event Keydown event on the trigger.
     * @returns {void}
     */
    onKeydown: (event: KeyboardEvent): void => {
      triggerProps.onKeydown?.(event)
      onTriggerKeydown(event)
    },
  }
}

provide(dropdownMenuKey, {
  /**
   * Closes the menu after a selection and returns the focus to the trigger.
   * @returns {void}
   */
  close: () => popover.value?.close('action', true),
})
</script>

<template>
  <Popover
    :id="menuId"
    ref="popover"
    v-model:open="open"
    role="menu"
    :trigger="trigger"
    :placement="placement"
    :offset="offset"
    :close-on-outside-click="closeOnOutsideClick"
    :close-on-escape="closeOnEscape"
    :initial-focus="false"
    v-bind="attrs"
    :class="cn(styles.content(), props.class)"
    @open="onOpen"
    @close="(reason) => emit('close', reason)"
    @keydown="onMenuKeydown"
  >
    <template #trigger="{ props: triggerProps, open: isOpen }">
      <slot name="trigger" :props="withKeyboard(triggerProps)" :open="isOpen" />
    </template>
    <slot />
  </Popover>
</template>
