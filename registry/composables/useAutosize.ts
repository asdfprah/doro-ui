import {
  onBeforeUnmount,
  onMounted,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type ShallowRef,
} from 'vue'

/**
 * Options of {@link useAutosize}.
 * @property {MaybeRefOrGetter<boolean>} enabled Whether the textarea grows with its content.
 * @property {MaybeRefOrGetter<number>} [minRows] Smallest height, in rows; 1 by default.
 * @property {MaybeRefOrGetter<number | undefined>} [maxRows] Largest height, in rows; beyond it the textarea scrolls.
 */
export interface AutosizeOptions {
  enabled: MaybeRefOrGetter<boolean>
  minRows?: MaybeRefOrGetter<number>
  maxRows?: MaybeRefOrGetter<number | undefined>
}

/**
 * Makes a textarea grow and shrink with its content between a minimum and a maximum number of
 * rows, showing a scrollbar only past the maximum. It recalculates when the options change and
 * when the textarea width changes; call the returned function after the content changes.
 * @param {Readonly<ShallowRef<HTMLTextAreaElement | null>>} textarea Textarea element.
 * @param {AutosizeOptions} options Whether it is enabled and its row limits.
 * @returns {() => void} Recalculates the height.
 */
export function useAutosize(
  textarea: Readonly<ShallowRef<HTMLTextAreaElement | null>>,
  options: AutosizeOptions,
): () => void {
  let observer: ResizeObserver | null = null
  let lastWidth = 0

  /**
   * Sets the textarea height from its content and row limits, or removes it when disabled.
   * @returns {void}
   */
  function resize(): void {
    const element = textarea.value
    if (!element) return
    if (!toValue(options.enabled)) {
      element.style.removeProperty('height')
      element.style.removeProperty('overflow-y')
      return
    }
    const style = getComputedStyle(element)
    const fontSize = Number.parseFloat(style.fontSize) || 16
    const lineHeight = Number.parseFloat(style.lineHeight) || fontSize * 1.5
    const padding =
      Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom) || 0
    const border =
      Number.parseFloat(style.borderTopWidth) + Number.parseFloat(style.borderBottomWidth) || 0

    element.style.height = 'auto'
    const content = element.scrollHeight - padding
    const min = (toValue(options.minRows) ?? 1) * lineHeight
    const max = (toValue(options.maxRows) ?? Number.POSITIVE_INFINITY) * lineHeight
    const height = Math.min(Math.max(content, min), max)

    element.style.height = `${height + padding + border}px`
    element.style.overflowY = content > max ? 'auto' : 'hidden'
  }

  onMounted(() => {
    resize()
    if (typeof ResizeObserver === 'undefined' || !textarea.value) return
    observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0
      if (width === lastWidth) return
      lastWidth = width
      resize()
    })
    observer.observe(textarea.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  watch(
    () => [toValue(options.enabled), toValue(options.minRows), toValue(options.maxRows)],
    resize,
  )

  return resize
}
