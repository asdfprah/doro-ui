const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]',
  '[contenteditable="true"]',
].join(',')

/**
 * Lists the elements of a container that the user can reach with Tab, in document order.
 * @param {ParentNode} root Container to search in.
 * @returns {HTMLElement[]} Focusable elements, excluding negative `tabindex` and hidden ones.
 */
export function getFocusableElements(root: ParentNode = document): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) =>
      element.tabIndex >= 0 && !element.closest('[inert]') && !element.closest('[hidden]'),
  )
}

/**
 * Moves the focus to the first element of a container the user can reach with Tab, or to the
 * container itself when it has none.
 * @param {HTMLElement} root Container to focus into.
 * @returns {void}
 */
export function focusFirst(root: HTMLElement): void {
  const [first] = getFocusableElements(root)
  ;(first ?? root).focus()
}

/**
 * Moves the focus to the element that follows another in the Tab order of the page, as pressing
 * Tab on it would.
 * @param {HTMLElement} element Element to continue from.
 * @returns {void}
 */
export function focusAfter(element: HTMLElement): void {
  const focusable = getFocusableElements()
  const next = focusable.find(
    (candidate) =>
      !element.contains(candidate) &&
      Boolean(element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING),
  )
  ;(next ?? element).focus()
}
