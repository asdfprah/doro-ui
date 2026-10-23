import type { ComponentPublicInstance, HTMLAttributes } from 'vue'
import type { FloatingPlacement } from '@doro/composables/useFloating'

export type PopoverTrigger = 'click' | 'contextmenu'

export type PopoverRole = 'dialog' | 'menu' | 'listbox'

export type PopoverCloseReason = 'escape' | 'outside' | 'trigger' | 'tab' | 'action'

/**
 * Props to bind with `v-bind` on the element that opens the popover. They hold its reference,
 * its ARIA state and the listeners of the chosen trigger mode. In `click` mode they include
 * `aria-haspopup` with the kind of popup, `aria-expanded` with the open state and
 * `aria-controls` with the panel id while it is rendered.
 * @property {(element: Element | ComponentPublicInstance | null) => void} ref Registers the trigger element.
 * @property {(event: MouseEvent) => void} [onClick] Toggles the popover, in `click` mode.
 * @property {(event: KeyboardEvent) => void} [onKeydown] Keyboard handling added by components built on the popover, such as menus.
 * @property {(event: MouseEvent) => void} [onContextmenu] Opens at the pointer, in `contextmenu` mode.
 * @property {(event: TouchEvent) => void} [onTouchstart] Starts a long press, in `contextmenu` mode.
 * @property {(event: TouchEvent) => void} [onTouchmove] Cancels a long press when the finger moves, in `contextmenu` mode.
 * @property {() => void} [onTouchend] Cancels a long press, in `contextmenu` mode.
 * @property {() => void} [onTouchcancel] Cancels a long press, in `contextmenu` mode.
 * @property {Record<string, string>} [style] Disables the iOS long-press callout, in `contextmenu` mode.
 */
export interface PopoverTriggerProps {
  ref: (element: Element | ComponentPublicInstance | null) => void
  'aria-haspopup'?: PopoverRole
  'aria-expanded'?: boolean
  'aria-controls'?: string
  onClick?: (event: MouseEvent) => void
  onKeydown?: (event: KeyboardEvent) => void
  onContextmenu?: (event: MouseEvent) => void
  onTouchstart?: (event: TouchEvent) => void
  onTouchmove?: (event: TouchEvent) => void
  onTouchend?: () => void
  onTouchcancel?: () => void
  style?: Record<string, string>
}

/**
 * Props of the Popover component, besides `v-model:open`. Native attributes such as `aria-label`
 * are passed to the floating panel.
 * @property {FloatingPlacement} [placement] Preferred side and alignment; `bottom-start` by default. It flips and shifts to stay on screen.
 * @property {number} [offset] Gap to the trigger in pixels; `4` by default.
 * @property {boolean} [matchTriggerWidth] Gives the panel the width of the trigger.
 * @property {PopoverTrigger} [trigger] `click` opens it next to the trigger; `contextmenu` opens it at the pointer with a right click, the context menu key or a long press.
 * @property {boolean} [closeOnOutsideClick] Closes when the user clicks or focuses outside; `true` by default.
 * @property {boolean} [closeOnEscape] Closes with Escape and returns the focus to the trigger; `true` by default.
 * @property {PopoverRole} [role] Role of the panel and kind of popup announced by the trigger; `dialog` by default.
 * @property {boolean} [initialFocus] Moves the focus into the panel when it opens; `true` by default.
 * @property {HTMLAttributes['class']} [class] Extra classes for the panel; they win over conflicting default classes.
 */
export interface PopoverProps extends /* @vue-ignore */ HTMLAttributes {
  placement?: FloatingPlacement
  offset?: number
  matchTriggerWidth?: boolean
  trigger?: PopoverTrigger
  closeOnOutsideClick?: boolean
  closeOnEscape?: boolean
  role?: PopoverRole
  initialFocus?: boolean
  class?: HTMLAttributes['class']
}

/**
 * Events of the Popover component.
 * @property {[]} open Emitted once the panel is shown and positioned.
 * @property {[reason: PopoverCloseReason]} close Emitted when the popover closes on behalf of the user, with how it happened.
 */
export interface PopoverEmits {
  open: []
  close: [reason: PopoverCloseReason]
}

/**
 * Slots of the Popover component.
 * @property {(scope: { props: PopoverTriggerProps, open: boolean, close: () => void }) => unknown} [trigger] Element that opens the popover; bind `props` on it.
 * @property {(scope: { close: () => void }) => unknown} [default] Panel content; `close` closes it and returns the focus to the trigger.
 */
export interface PopoverSlots {
  trigger?: (scope: { props: PopoverTriggerProps; open: boolean; close: () => void }) => unknown
  default?: (scope: { close: () => void }) => unknown
}
