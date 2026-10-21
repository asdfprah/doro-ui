import {
  computed,
  inject,
  nextTick,
  provide,
  ref,
  toValue,
  useId,
  watch,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
  type ShallowRef,
} from 'vue'
import { useScrollLock } from '@doro/composables/useScrollLock'
import { waitForTransition } from '@doro/lib/transition'

export type DialogCloseReason = 'escape' | 'backdrop' | 'button' | 'drag'

/**
 * Options of {@link useDialog}.
 * @property {MaybeRefOrGetter<boolean>} [modal] Shows the dialog as modal, with backdrop, inert page and scroll lock; `true` by default.
 * @property {MaybeRefOrGetter<boolean>} [closeOnBackdrop] Closes on clicks outside the dialog box when modal; `true` by default.
 * @property {MaybeRefOrGetter<boolean>} [closeOnEscape] Closes with Escape; `true` by default.
 * @property {MaybeRefOrGetter<string>} [closeLabel] Text of the close button of the header; `Close` by default.
 * @property {(reason: DialogCloseReason) => void} [onClose] Called when the user closes the dialog.
 * @property {() => void} [onClosed] Called once the dialog finished closing and its content was unmounted.
 */
export interface UseDialogOptions {
  modal?: MaybeRefOrGetter<boolean>
  closeOnBackdrop?: MaybeRefOrGetter<boolean>
  closeOnEscape?: MaybeRefOrGetter<boolean>
  closeLabel?: MaybeRefOrGetter<string>
  onClose?: (reason: DialogCloseReason) => void
  onClosed?: () => void
}

/**
 * Values and actions a dialog shares with its sections.
 * @property {string} titleId Id of the header content, which names the dialog.
 * @property {ComputedRef<string>} closeLabel Text of the close button.
 * @property {() => void} close Closes the dialog as if the close button was pressed.
 * @property {(present: boolean) => void} setHasHeader Tells the dialog whether a header names it.
 */
export interface DialogContext {
  titleId: string
  closeLabel: ComputedRef<string>
  close: () => void
  setHasHeader: (present: boolean) => void
}

/**
 * State and listeners returned by {@link useDialog}.
 * @property {Readonly<Ref<boolean>>} rendered Whether the dialog element must be mounted.
 * @property {Readonly<Ref<'open' | 'closed'>>} state Animation state, for a `data-state` attribute.
 * @property {ComputedRef<string | undefined>} labelledBy Id for `aria-labelledby` when a header names the dialog.
 * @property {Record<string, (event: Event) => void>} listeners Listeners to bind on the dialog element with `v-on`.
 * @property {(reason: DialogCloseReason) => void} requestClose Closes the dialog on behalf of the user, e.g. after a drag gesture.
 */
export interface UseDialogReturn {
  rendered: Readonly<Ref<boolean>>
  state: Readonly<Ref<'open' | 'closed'>>
  labelledBy: ComputedRef<string | undefined>
  listeners: Record<'cancel' | 'close' | 'click' | 'keydown', (event: Event) => void>
  requestClose: (reason: DialogCloseReason) => void
}

export const dialogKey: InjectionKey<DialogContext> = Symbol('Dialog')

/**
 * Drives a native `<dialog>` from an open model: it mounts the element, shows it as modal or
 * non-modal, runs the enter and leave animations through a `data-state` attribute, locks the page
 * scroll while modal, handles Escape and backdrop clicks, unmounts the content once closed and
 * shares a context with the dialog sections.
 * @param {Readonly<ShallowRef<HTMLDialogElement | null>>} dialog Dialog element.
 * @param {Ref<boolean>} open Open state, usually the component's `v-model:open`.
 * @param {UseDialogOptions} [options] Behavior and close callback.
 * @returns {UseDialogReturn} State and listeners for the dialog element.
 */
export function useDialog(
  dialog: Readonly<ShallowRef<HTMLDialogElement | null>>,
  open: Ref<boolean>,
  options: UseDialogOptions = {},
): UseDialogReturn {
  const rendered = ref(false)
  const state = ref<'open' | 'closed'>('closed')
  const hasHeader = ref(false)
  const titleId = useId()
  const modal = computed(() => toValue(options.modal) ?? true)

  useScrollLock(() => rendered.value && modal.value)

  /**
   * Mounts the dialog, shows it and starts the enter animation.
   * @returns {Promise<void>} Resolves once the dialog is shown.
   */
  async function show(): Promise<void> {
    rendered.value = true
    await nextTick()
    const element = dialog.value
    if (!element || !open.value) return
    if (!element.open) {
      if (modal.value) element.showModal()
      else element.show()
    }
    element.getBoundingClientRect()
    state.value = 'open'
  }

  /**
   * Starts the leave animation and, once it ends, closes and unmounts the dialog unless it was
   * reopened meanwhile.
   * @returns {Promise<void>} Resolves once the dialog is unmounted.
   */
  async function hide(): Promise<void> {
    if (!rendered.value) return
    state.value = 'closed'
    await nextTick()
    await waitForTransition(dialog.value)
    if (open.value) return
    dialog.value?.close()
    rendered.value = false
    options.onClosed?.()
  }

  /**
   * Closes the dialog on behalf of the user.
   * @param {DialogCloseReason} reason How the user closed it.
   * @returns {void}
   */
  function requestClose(reason: DialogCloseReason): void {
    open.value = false
    options.onClose?.(reason)
  }

  const listeners: UseDialogReturn['listeners'] = {
    /**
     * Replaces the native Escape close of modal dialogs by the animated one, or ignores it.
     * @param {Event} event Cancel event.
     * @returns {void}
     */
    cancel: (event: Event): void => {
      event.preventDefault()
      if (toValue(options.closeOnEscape) ?? true) requestClose('escape')
    },
    /**
     * Keeps the open state in sync when the browser closes the dialog on its own. Browsers fire
     * this event after `close()`, so it is ignored when the dialog was shown again meanwhile.
     * @returns {void}
     */
    close: (): void => {
      if (!open.value || dialog.value?.open) return
      state.value = 'closed'
      rendered.value = false
      requestClose('escape')
      options.onClosed?.()
    },
    /**
     * Closes a modal dialog when the click lands on the backdrop, outside the dialog box.
     * @param {Event} event Click event.
     * @returns {void}
     */
    click: (event: Event): void => {
      const element = dialog.value
      const closeOnBackdrop = toValue(options.closeOnBackdrop) ?? true
      if (!modal.value || !closeOnBackdrop || !element || event.target !== element) return
      const { clientX, clientY } = event as MouseEvent
      const box = element.getBoundingClientRect()
      const outside =
        clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom
      if (outside) requestClose('backdrop')
    },
    /**
     * Closes a non-modal dialog with Escape while the focus is inside it; modal dialogs use the
     * cancel event instead.
     * @param {Event} event Keydown event.
     * @returns {void}
     */
    keydown: (event: Event): void => {
      if (modal.value || (event as KeyboardEvent).key !== 'Escape') return
      if (!(toValue(options.closeOnEscape) ?? true)) return
      event.preventDefault()
      requestClose('escape')
    },
  }

  provide(dialogKey, {
    titleId,
    closeLabel: computed(() => toValue(options.closeLabel) ?? 'Close'),
    /**
     * Closes the dialog from its close button.
     * @returns {void}
     */
    close: () => requestClose('button'),
    /**
     * Tells the dialog whether a header names it.
     * @param {boolean} present Whether a header is mounted.
     * @returns {void}
     */
    setHasHeader: (present: boolean) => {
      hasHeader.value = present
    },
  })

  watch(open, (value) => (value ? show() : hide()), { immediate: true })

  return {
    rendered,
    state,
    labelledBy: computed(() => (hasHeader.value ? titleId : undefined)),
    listeners,
    requestClose,
  }
}

/**
 * Reads the context of the dialog that contains the calling section.
 * @param {string} component Name of the calling section, for the error message.
 * @param {string} parent Name of the dialog component the section belongs to.
 * @returns {DialogContext} Dialog context.
 * @throws {Error} When the section is not inside a dialog component.
 */
export function useDialogContext(component: string, parent: string): DialogContext {
  const context = inject(dialogKey, null)
  if (!context) {
    throw new Error(`${component} must be used inside a ${parent}.`)
  }
  return context
}
