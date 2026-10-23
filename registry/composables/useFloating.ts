import {
  onBeforeUnmount,
  ref,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type Ref,
  type ShallowRef,
} from 'vue'

export type FloatingSide = 'top' | 'bottom' | 'start' | 'end'

export type FloatingAlign = 'start' | 'center' | 'end'

export type FloatingPlacement = FloatingSide | `${FloatingSide}-start` | `${FloatingSide}-end`

export type PhysicalSide = 'top' | 'bottom' | 'left' | 'right'

/** Anything that can report a rectangle, such as an element or a point for context menus. */
export interface VirtualElement {
  getBoundingClientRect: () => DOMRect
}

/**
 * Input of {@link computePosition}, all in viewport pixels.
 * @property {Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'>} reference Rectangle the floating element is anchored to.
 * @property {{ width: number, height: number }} floating Natural size of the floating element.
 * @property {{ width: number, height: number }} viewport Visible area.
 * @property {FloatingPlacement} placement Preferred side and alignment.
 * @property {number} offset Gap between the reference and the floating element.
 * @property {number} padding Minimum distance to the viewport edges.
 * @property {boolean} rtl Whether `start` and `end` mean right and left.
 */
export interface PositionInput {
  reference: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom' | 'width' | 'height'>
  floating: { width: number; height: number }
  viewport: { width: number; height: number }
  placement: FloatingPlacement
  offset: number
  padding: number
  rtl: boolean
}

/**
 * Output of {@link computePosition}.
 * @property {number} x Left coordinate for `position: fixed`.
 * @property {number} y Top coordinate for `position: fixed`.
 * @property {PhysicalSide} side Side actually used, after flipping when the preferred one does not fit.
 * @property {FloatingAlign} align Alignment along the side.
 * @property {number} maxHeight Height available before the floating element needs to scroll.
 */
export interface PositionResult {
  x: number
  y: number
  side: PhysicalSide
  align: FloatingAlign
  maxHeight: number
}

const OPPOSITE: Readonly<Record<PhysicalSide, PhysicalSide>> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
}

/**
 * Keeps a value between a minimum and a maximum; the minimum wins when they cross.
 * @param {number} value Value to limit.
 * @param {number} min Smallest allowed value.
 * @param {number} max Largest allowed value.
 * @returns {number} Limited value.
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

/**
 * Places a floating element next to a reference rectangle: on the preferred side, or the
 * opposite one when it does not fit and there is more room there, aligned as asked and shifted
 * to stay inside the viewport.
 * @param {PositionInput} input Rectangles and preferences.
 * @returns {PositionResult} Coordinates, side used and available height.
 */
export function computePosition(input: PositionInput): PositionResult {
  const { reference, floating, viewport, offset, padding, rtl } = input
  const [preferred = 'bottom', alignment] = input.placement.split('-') as [
    FloatingSide,
    FloatingAlign | undefined,
  ]
  const align: FloatingAlign = alignment ?? 'center'
  const physical: PhysicalSide =
    preferred === 'start'
      ? rtl
        ? 'right'
        : 'left'
      : preferred === 'end'
        ? rtl
          ? 'left'
          : 'right'
        : preferred

  const space: Record<PhysicalSide, number> = {
    top: reference.top - offset - padding,
    bottom: viewport.height - padding - reference.bottom - offset,
    left: reference.left - offset - padding,
    right: viewport.width - padding - reference.right - offset,
  }
  /**
   * Size the floating element needs on a side: its height above or below, its width beside.
   * @param {PhysicalSide} side Side to check.
   * @returns {number} Needed space in pixels.
   */
  const needed = (side: PhysicalSide): number =>
    side === 'top' || side === 'bottom' ? floating.height : floating.width

  let side = physical
  if (space[side] < needed(side) && space[OPPOSITE[side]] > space[side]) {
    side = OPPOSITE[side]
  }

  const vertical = side === 'top' || side === 'bottom'
  const maxHeight = vertical ? Math.max(0, space[side]) : viewport.height - padding * 2
  const height = Math.min(floating.height, maxHeight)

  let x: number
  let y: number
  if (vertical) {
    y = side === 'bottom' ? reference.bottom + offset : reference.top - offset - height
    const startX = rtl ? reference.right - floating.width : reference.left
    const endX = rtl ? reference.left : reference.right - floating.width
    const centerX = reference.left + reference.width / 2 - floating.width / 2
    x = align === 'start' ? startX : align === 'end' ? endX : centerX
    x = clamp(x, padding, viewport.width - padding - floating.width)
  } else {
    x = side === 'right' ? reference.right + offset : reference.left - offset - floating.width
    const centerY = reference.top + reference.height / 2 - height / 2
    y = align === 'start' ? reference.top : align === 'end' ? reference.bottom - height : centerY
    y = clamp(y, padding, viewport.height - padding - height)
  }

  return { x, y, side, align, maxHeight }
}

/**
 * Options of {@link useFloating}.
 * @property {MaybeRefOrGetter<boolean>} open Whether the floating element is shown; positions are only tracked while it is.
 * @property {MaybeRefOrGetter<FloatingPlacement>} [placement] Preferred side and alignment; `bottom-start` by default.
 * @property {MaybeRefOrGetter<number>} [offset] Gap to the reference in pixels; `4` by default.
 * @property {MaybeRefOrGetter<number>} [padding] Minimum distance to the viewport edges in pixels; `8` by default.
 * @property {MaybeRefOrGetter<boolean>} [matchReferenceWidth] Gives the floating element the reference width.
 */
export interface UseFloatingOptions {
  open: MaybeRefOrGetter<boolean>
  placement?: MaybeRefOrGetter<FloatingPlacement>
  offset?: MaybeRefOrGetter<number>
  padding?: MaybeRefOrGetter<number>
  matchReferenceWidth?: MaybeRefOrGetter<boolean>
}

/**
 * State returned by {@link useFloating}.
 * @property {Ref<Record<string, string>>} styles Inline styles for the floating element.
 * @property {Ref<PhysicalSide>} side Side in use, for a `data-side` attribute.
 * @property {() => void} update Recalculates the position immediately.
 */
export interface UseFloatingReturn {
  styles: Ref<Record<string, string>>
  side: Ref<PhysicalSide>
  update: () => void
}

/**
 * Keeps a floating element next to a reference element or point with `position: fixed`, so it
 * follows the reference through page and container scrolling. While open it recalculates once
 * per frame on scroll, resize and size changes of both elements.
 * @param {MaybeRefOrGetter<Element | VirtualElement | null>} reference Element or point to anchor to.
 * @param {Readonly<ShallowRef<HTMLElement | null>>} floating Floating element.
 * @param {UseFloatingOptions} options Open state and placement preferences.
 * @returns {UseFloatingReturn} Styles, side and a manual update.
 */
export function useFloating(
  reference: MaybeRefOrGetter<Element | VirtualElement | null>,
  floating: Readonly<ShallowRef<HTMLElement | null>>,
  options: UseFloatingOptions,
): UseFloatingReturn {
  const styles = ref<Record<string, string>>({})
  const side = ref<PhysicalSide>('bottom')
  let frame = 0
  let observer: ResizeObserver | null = null

  /**
   * Measures both elements and applies the computed position.
   * @returns {void}
   */
  function update(): void {
    const anchor = toValue(reference)
    const element = floating.value
    if (!anchor || !element) return
    const rect = anchor.getBoundingClientRect()
    const matchWidth = toValue(options.matchReferenceWidth) ?? false
    const chrome = element.offsetHeight - element.clientHeight
    const directionSource = anchor instanceof Element ? anchor : document.documentElement
    const result = computePosition({
      reference: rect,
      floating: {
        width: matchWidth ? rect.width : element.offsetWidth,
        height: Math.max(element.offsetHeight, element.scrollHeight + chrome),
      },
      viewport: {
        width: document.documentElement.clientWidth || window.innerWidth,
        height: window.innerHeight,
      },
      placement: toValue(options.placement) ?? 'bottom-start',
      offset: toValue(options.offset) ?? 4,
      padding: toValue(options.padding) ?? 8,
      rtl: getComputedStyle(directionSource).direction === 'rtl',
    })
    side.value = result.side
    styles.value = {
      position: 'fixed',
      left: `${result.x}px`,
      top: `${result.y}px`,
      maxHeight: `${result.maxHeight}px`,
      ...(matchWidth ? { width: `${rect.width}px` } : {}),
    }
  }

  /**
   * Schedules an update for the next frame, merging repeated requests.
   * @returns {void}
   */
  function schedule(): void {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      update()
    })
  }

  /**
   * Starts tracking scroll, resize and size changes.
   * @returns {void}
   */
  function start(): void {
    window.addEventListener('scroll', schedule, { capture: true, passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    if (typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(schedule)
    const anchor = toValue(reference)
    if (anchor instanceof Element) observer.observe(anchor)
    if (floating.value) observer.observe(floating.value)
  }

  /**
   * Stops tracking and cancels a pending update.
   * @returns {void}
   */
  function stop(): void {
    window.removeEventListener('scroll', schedule, { capture: true })
    window.removeEventListener('resize', schedule)
    observer?.disconnect()
    observer = null
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }

  watch(
    () => [toValue(options.open), floating.value] as const,
    ([open, element]) => {
      stop()
      if (open && element) {
        update()
        start()
      }
    },
    { flush: 'post' },
  )

  onBeforeUnmount(stop)

  return { styles, side, update }
}
