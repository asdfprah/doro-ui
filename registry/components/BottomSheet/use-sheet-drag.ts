import { computed, ref, toValue, type MaybeRefOrGetter, type Ref, type ShallowRef } from 'vue'

const INTERACTIVE = 'button, a, input, select, textarea, [role="button"], [contenteditable="true"]'
const MAX_DISTANCE = 160
const DISTANCE_RATIO = 0.25
const FLICK_VELOCITY = 0.5

/**
 * Options of {@link useSheetDrag}.
 * @property {MaybeRefOrGetter<boolean>} enabled Whether dragging can dismiss the sheet.
 * @property {() => void} onDismiss Called when a drag ends far or fast enough.
 */
export interface SheetDragOptions {
  enabled: MaybeRefOrGetter<boolean>
  onDismiss: () => void
}

/**
 * State returned by {@link useSheetDrag}.
 * @property {Readonly<Ref<boolean>>} dragging Whether the sheet is being dragged, to pause its transition.
 * @property {Readonly<Ref<Record<string, string> | undefined>>} style Inline style that follows the finger while dragging.
 * @property {(event: PointerEvent) => void} onPointerdown Starts a drag from an element marked with `data-sheet-drag`.
 */
export interface SheetDragReturn {
  dragging: Readonly<Ref<boolean>>
  style: Readonly<Ref<Record<string, string> | undefined>>
  onPointerdown: (event: PointerEvent) => void
}

/**
 * Lets the user dismiss a bottom sheet by dragging it down from its handle or header. The sheet
 * follows the pointer; releasing it past a quarter of its height (up to 160px) or with a quick
 * flick dismisses it, otherwise it moves back. Controls inside the drag area keep working.
 * @param {Readonly<ShallowRef<HTMLElement | null>>} sheet Sheet element.
 * @param {SheetDragOptions} options Whether dragging is enabled and what dismissing does.
 * @returns {SheetDragReturn} Drag state and the pointer down listener for the sheet.
 */
export function useSheetDrag(
  sheet: Readonly<ShallowRef<HTMLElement | null>>,
  options: SheetDragOptions,
): SheetDragReturn {
  const offset = ref(0)
  const dragging = ref(false)
  let startY = 0
  let startTime = 0

  /**
   * Moves the sheet with the pointer, never above its resting position.
   * @param {PointerEvent} event Pointer move event.
   * @returns {void}
   */
  function onPointermove(event: PointerEvent): void {
    offset.value = Math.max(0, event.clientY - startY)
  }

  /**
   * Ends the drag, dismissing the sheet or moving it back.
   * @returns {void}
   */
  function onPointerup(): void {
    const element = sheet.value
    element?.removeEventListener('pointermove', onPointermove)
    element?.removeEventListener('pointerup', onPointerup)
    element?.removeEventListener('pointercancel', onPointerup)
    const distance = offset.value
    const velocity = distance / Math.max(1, Date.now() - startTime)
    const threshold = Math.min(MAX_DISTANCE, (element?.offsetHeight ?? 0) * DISTANCE_RATIO)
    dragging.value = false
    offset.value = 0
    if (distance > 0 && (distance >= threshold || velocity >= FLICK_VELOCITY)) {
      options.onDismiss()
    }
  }

  /**
   * Starts a drag when the pointer goes down on the drag area outside its controls.
   * @param {PointerEvent} event Pointer down event.
   * @returns {void}
   */
  function onPointerdown(event: PointerEvent): void {
    const element = sheet.value
    const target = event.target as Element | null
    if (!toValue(options.enabled) || !element || event.button !== 0 || !target) return
    if (!target.closest('[data-sheet-drag]') || target.closest(INTERACTIVE)) return
    startY = event.clientY
    startTime = Date.now()
    dragging.value = true
    element.setPointerCapture?.(event.pointerId)
    element.addEventListener('pointermove', onPointermove)
    element.addEventListener('pointerup', onPointerup)
    element.addEventListener('pointercancel', onPointerup)
  }

  return {
    dragging,
    style: computed(() =>
      dragging.value ? { translate: `0 ${offset.value}px`, transition: 'none' } : undefined,
    ),
    onPointerdown,
  }
}
