<script setup lang="ts">
/**
 * Floating panel with any content, anchored to a trigger element or, in `contextmenu` mode, to
 * the pointer. The trigger is the consumer's own element: the `trigger` slot provides props to
 * bind on it, so no wrapper element is added. The panel is rendered in the top layer when the
 * browser supports popovers, follows the trigger through scrolling, flips and shifts to stay on
 * screen, closes on outside clicks, Escape and Tab, and unmounts once closed.
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  shallowRef,
  useAttrs,
  useId,
  useTemplateRef,
  watch,
  type ComponentPublicInstance,
} from 'vue'
import { useFloating, type VirtualElement } from '@doro/composables/useFloating'
import { cn } from '@doro/lib/cn'
import { focusAfter, focusFirst, getFocusableElements } from '@doro/lib/focus'
import { waitForTransition } from '@doro/lib/transition'
import { popoverVariants } from './popover.variants'
import type {
  PopoverCloseReason,
  PopoverEmits,
  PopoverProps,
  PopoverSlots,
  PopoverTriggerProps,
} from './types'

defineOptions({ inheritAttrs: false })

const LONG_PRESS_MS = 500
const LONG_PRESS_TOLERANCE = 10

const props = withDefaults(defineProps<PopoverProps>(), {
  placement: 'bottom-start',
  offset: 4,
  trigger: 'click',
  closeOnOutsideClick: true,
  closeOnEscape: true,
  role: 'dialog',
  initialFocus: true,
  class: undefined,
})

const open = defineModel<boolean>('open', { default: false })

const emit = defineEmits<PopoverEmits>()

defineSlots<PopoverSlots>()

const attrs = useAttrs()
const panelId = useId()
const panel = useTemplateRef<HTMLElement>('panel')
const triggerElement = shallowRef<HTMLElement | null>(null)
const point = shallowRef<VirtualElement | null>(null)
const rendered = ref(false)
const state = ref<'open' | 'closed'>('closed')

let pressTimer: ReturnType<typeof setTimeout> | undefined
let pressStart = { x: 0, y: 0 }
let ignoreContextMenuUntil = 0

const panelAttributes = computed(() => ({ popover: 'manual', ...attrs }))

const { styles, side, update } = useFloating(() => point.value ?? triggerElement.value, panel, {
  open: () => rendered.value,
  placement: () => props.placement,
  offset: () => props.offset,
  matchReferenceWidth: () => props.matchTriggerWidth,
})

/**
 * Stores the trigger element, unwrapping component instances such as a Button.
 * @param {Element | ComponentPublicInstance | null} target Element or component bound with the trigger props.
 * @returns {void}
 */
function setTrigger(target: Element | ComponentPublicInstance | null): void {
  const element = target instanceof Element ? target : (target?.$el as Element | undefined)
  triggerElement.value = element instanceof HTMLElement ? element : null
}

/**
 * Closes the popover on behalf of the user.
 * @param {PopoverCloseReason} reason How it was closed.
 * @param {boolean} [returnFocus] Whether the focus goes back to the trigger.
 * @returns {void}
 */
function close(reason: PopoverCloseReason, returnFocus = false): void {
  if (!open.value) return
  open.value = false
  emit('close', reason)
  if (returnFocus) triggerElement.value?.focus()
}

/**
 * Opens the popover anchored to a point of the viewport, or moves it there when already open.
 * @param {number} x Horizontal coordinate.
 * @param {number} y Vertical coordinate.
 * @returns {void}
 */
function openAt(x: number, y: number): void {
  point.value = {
    /**
     * Reports the point as an empty rectangle.
     * @returns {DOMRect} Rectangle at the point.
     */
    getBoundingClientRect: () => new DOMRect(x, y, 0, 0),
  }
  if (open.value) update()
  else open.value = true
}

/**
 * Closes the popover when the user presses or focuses outside the trigger and the panel.
 * @param {Event} event Pointer down or focus in event.
 * @returns {void}
 */
function onOutside(event: Event): void {
  const target = event.target as Node | null
  if (!target || panel.value?.contains(target) || triggerElement.value?.contains(target)) return
  if (props.closeOnOutsideClick) close('outside')
}

/**
 * Closes the popover with Escape before other components, such as a surrounding modal, react.
 * @param {KeyboardEvent} event Keydown event.
 * @returns {void}
 */
function onDocumentKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !props.closeOnEscape) return
  event.preventDefault()
  event.stopPropagation()
  close('escape', true)
}

/**
 * Closes the popover when Tab would leave the panel, continuing from the trigger as if the panel
 * were right after it.
 * @param {KeyboardEvent} event Keydown event on the panel.
 * @returns {void}
 */
function onPanelKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Tab' || !panel.value) return
  const focusable = getFocusableElements(panel.value)
  const leaving = event.shiftKey
    ? !focusable.length || document.activeElement === focusable[0]
    : !focusable.length || document.activeElement === focusable.at(-1)
  if (!leaving) return
  event.preventDefault()
  const trigger = triggerElement.value
  close('tab')
  if (!trigger) return
  if (event.shiftKey) trigger.focus()
  else focusAfter(trigger)
}

/**
 * Starts or stops listening to document events that close the popover.
 * @param {boolean} active Whether to listen.
 * @returns {void}
 */
function listen(active: boolean): void {
  if (active) {
    document.addEventListener('pointerdown', onOutside, true)
    document.addEventListener('focusin', onOutside, true)
    document.addEventListener('keydown', onDocumentKeydown, true)
  } else {
    document.removeEventListener('pointerdown', onOutside, true)
    document.removeEventListener('focusin', onOutside, true)
    document.removeEventListener('keydown', onDocumentKeydown, true)
  }
}

/**
 * Mounts and shows the panel, positions it, starts the enter animation and moves the focus.
 * @returns {Promise<void>} Resolves once the panel is shown.
 */
async function show(): Promise<void> {
  rendered.value = true
  await nextTick()
  const element = panel.value
  if (!element || !open.value) return
  if (typeof element.showPopover === 'function' && !element.matches(':popover-open')) {
    element.showPopover()
  }
  update()
  element.getBoundingClientRect()
  state.value = 'open'
  listen(true)
  if (props.initialFocus) focusFirst(element)
  emit('open')
}

/**
 * Starts the leave animation and, once it ends, hides and unmounts the panel unless it was
 * reopened meanwhile.
 * @returns {Promise<void>} Resolves once the panel is unmounted.
 */
async function hide(): Promise<void> {
  listen(false)
  if (!rendered.value) return
  state.value = 'closed'
  await nextTick()
  await waitForTransition(panel.value)
  if (open.value) return
  const element = panel.value
  if (element && typeof element.hidePopover === 'function' && element.matches(':popover-open')) {
    element.hidePopover()
  }
  rendered.value = false
  point.value = null
}

/**
 * Cancels a pending long press.
 * @returns {void}
 */
function cancelPress(): void {
  clearTimeout(pressTimer)
  pressTimer = undefined
}

const triggerProps = computed<PopoverTriggerProps>(() => {
  if (props.trigger === 'contextmenu') {
    return {
      ref: setTrigger,
      style: { WebkitTouchCallout: 'none' },
      /**
       * Opens at the pointer on right click, or next to the element with the context menu key.
       * @param {MouseEvent} event Context menu event.
       * @returns {void}
       */
      onContextmenu: (event: MouseEvent): void => {
        event.preventDefault()
        if (Date.now() < ignoreContextMenuUntil) return
        if (event.button === 2) {
          openAt(event.clientX, event.clientY)
        } else {
          point.value = null
          open.value = true
        }
      },
      /**
       * Starts a long press that opens the popover at the finger, for browsers without one.
       * @param {TouchEvent} event Touch start event.
       * @returns {void}
       */
      onTouchstart: (event: TouchEvent): void => {
        const touch = event.touches[0]
        cancelPress()
        if (event.touches.length !== 1 || !touch) return
        pressStart = { x: touch.clientX, y: touch.clientY }
        pressTimer = setTimeout(() => {
          ignoreContextMenuUntil = Date.now() + 1000
          openAt(pressStart.x, pressStart.y)
        }, LONG_PRESS_MS)
      },
      /**
       * Cancels the long press when the finger moves away.
       * @param {TouchEvent} event Touch move event.
       * @returns {void}
       */
      onTouchmove: (event: TouchEvent): void => {
        const touch = event.touches[0]
        if (!touch) return
        const moved = Math.hypot(touch.clientX - pressStart.x, touch.clientY - pressStart.y)
        if (moved > LONG_PRESS_TOLERANCE) cancelPress()
      },
      onTouchend: cancelPress,
      onTouchcancel: cancelPress,
    }
  }
  return {
    ref: setTrigger,
    'aria-haspopup': props.role,
    'aria-expanded': open.value,
    'aria-controls': rendered.value ? panelId : undefined,
    /**
     * Opens or closes the popover next to the trigger.
     * @returns {void}
     */
    onClick: (): void => {
      point.value = null
      if (open.value) close('trigger')
      else open.value = true
    },
  }
})

watch(open, (value) => (value ? show() : hide()), { immediate: true })

onBeforeUnmount(() => {
  listen(false)
  cancelPress()
})

defineExpose({ close, update })
</script>

<template>
  <slot name="trigger" :props="triggerProps" :open="open" :close="() => close('action', true)" />
  <Teleport to="body">
    <div
      v-if="rendered"
      :id="panelId"
      ref="panel"
      :role="role"
      tabindex="-1"
      v-bind="panelAttributes"
      :data-state="state"
      :data-side="side"
      :style="styles"
      :class="cn(popoverVariants(), props.class)"
      @keydown="onPanelKeydown"
    >
      <slot :close="() => close('action', true)" />
    </div>
  </Teleport>
</template>
