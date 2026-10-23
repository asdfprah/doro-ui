import { onBeforeUnmount, toValue, watch, type MaybeRefOrGetter } from 'vue'

let locks = 0
let saved: { overflow: string; paddingRight: string } | null = null

/**
 * Stops the page from scrolling, keeping its width by replacing the hidden scrollbar with
 * padding. Several locks can be active at once, e.g. for nested modals; the page scrolls again
 * when the last one is released.
 * @returns {() => void} Releases this lock; calling it more than once has no effect.
 */
export function lockScroll(): () => void {
  if (locks === 0) {
    const root = document.documentElement
    const scrollbar = window.innerWidth - root.clientWidth
    saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight }
    root.style.overflow = 'hidden'
    if (scrollbar > 0) {
      const padding = Number.parseFloat(getComputedStyle(root).paddingRight) || 0
      root.style.paddingRight = `${padding + scrollbar}px`
    }
  }
  locks += 1

  let released = false
  return () => {
    if (released) return
    released = true
    locks -= 1
    if (locks === 0 && saved) {
      document.documentElement.style.overflow = saved.overflow
      document.documentElement.style.paddingRight = saved.paddingRight
      saved = null
    }
  }
}

/**
 * Keeps the page from scrolling while a condition is true, releasing the lock when it becomes
 * false or the component unmounts.
 * @param {MaybeRefOrGetter<boolean>} active Whether the page must not scroll.
 * @returns {void}
 */
export function useScrollLock(active: MaybeRefOrGetter<boolean>): void {
  let release: (() => void) | undefined

  watch(
    () => toValue(active),
    (locked) => {
      if (locked && !release) {
        release = lockScroll()
      } else if (!locked && release) {
        release()
        release = undefined
      }
    },
    { immediate: true },
  )

  onBeforeUnmount(() => release?.())
}
