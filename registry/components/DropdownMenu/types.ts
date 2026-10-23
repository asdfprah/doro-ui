import type { HTMLAttributes } from 'vue'
import type { FloatingPlacement } from '@doro/composables/useFloating'
import type {
  PopoverCloseReason,
  PopoverTrigger,
  PopoverTriggerProps,
} from '@doro/components/Popover/types'

/**
 * Props of the DropdownMenu component, besides `v-model:open`. Native attributes such as
 * `aria-label` are passed to the menu panel.
 * @property {PopoverTrigger} [trigger] `click` opens it next to the trigger; `contextmenu` opens it at the pointer as a context menu.
 * @property {FloatingPlacement} [placement] Preferred side and alignment; `bottom-start` by default.
 * @property {number} [offset] Gap to the trigger in pixels; `4` by default.
 * @property {boolean} [closeOnOutsideClick] Closes when the user clicks outside; `true` by default.
 * @property {boolean} [closeOnEscape] Closes with Escape; `true` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the menu panel; they win over conflicting default classes.
 */
export interface DropdownMenuProps extends /* @vue-ignore */ HTMLAttributes {
  trigger?: PopoverTrigger
  placement?: FloatingPlacement
  offset?: number
  closeOnOutsideClick?: boolean
  closeOnEscape?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Events of the DropdownMenu component.
 * @property {[reason: PopoverCloseReason]} close Emitted when the menu closes on behalf of the user; `action` means an item was selected.
 */
export interface DropdownMenuEmits {
  close: [reason: PopoverCloseReason]
}

/**
 * Slots of the DropdownMenu component.
 * @property {(scope: { props: PopoverTriggerProps, open: boolean }) => unknown} [trigger] Element that opens the menu; bind `props` on it.
 * @property {() => unknown} [default] Menu content: items, separators, labels and groups.
 */
export interface DropdownMenuSlots {
  trigger?: (scope: { props: PopoverTriggerProps; open: boolean }) => unknown
  default?: () => unknown
}

export type DropdownMenuItemColor = 'default' | 'danger'

/**
 * Event passed to the `select` listener of an item; call `preventDefault()` to keep the menu open.
 * @property {boolean} defaultPrevented Whether the menu stays open.
 * @property {() => void} preventDefault Keeps the menu open after this selection.
 */
export interface DropdownMenuSelectEvent {
  defaultPrevented: boolean
  preventDefault: () => void
}

/**
 * Props of the DropdownMenu.Item component.
 * @property {boolean} [disabled] Skips the item when navigating and ignores selection.
 * @property {DropdownMenuItemColor} [color] `danger` for destructive actions; `default` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface DropdownMenuItemProps extends /* @vue-ignore */ HTMLAttributes {
  disabled?: boolean
  color?: DropdownMenuItemColor
  class?: HTMLAttributes['class']
}

/**
 * Events of the DropdownMenu.Item component.
 * @property {[event: DropdownMenuSelectEvent]} select Emitted when the item is chosen with the pointer or the keyboard.
 */
export interface DropdownMenuItemEmits {
  select: [event: DropdownMenuSelectEvent]
}

/**
 * Props of the DropdownMenu.Group component.
 * @property {string} [label] Visible title of the group, which also names it for screen readers.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface DropdownMenuGroupProps extends /* @vue-ignore */ HTMLAttributes {
  label?: string
  class?: HTMLAttributes['class']
}

/**
 * Props of the DropdownMenu.Separator and DropdownMenu.Label components.
 * @property {HTMLAttributes['class']} [class] Extra classes; they win over conflicting default classes.
 */
export interface DropdownMenuPartProps extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes['class']
}

/**
 * Slots of the DropdownMenu.Item, DropdownMenu.Label and DropdownMenu.Group components.
 * @property {() => unknown} [default] Content: any visual content for items and labels, items for groups.
 */
export interface DropdownMenuPartSlots {
  default?: () => unknown
}

/**
 * Actions a dropdown menu shares with its items.
 * @property {() => void} close Closes the menu after a selection and returns the focus to the trigger.
 */
export interface DropdownMenuContext {
  close: () => void
}
