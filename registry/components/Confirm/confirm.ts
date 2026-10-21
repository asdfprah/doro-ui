import { computed, shallowReactive, type ComputedRef } from 'vue'
import type {
  ConfirmOptions,
  DialogCancelReason,
  DialogKind,
  DialogOptions,
  DialogRequest,
  PromptOptions,
} from './types'

/** Rejection of a confirm or prompt the user dismissed, with how they did it. */
export class DialogCancelledError extends Error {
  readonly reason: DialogCancelReason

  /**
   * Creates the rejection for a dismissed dialog.
   * @param {DialogCancelReason} reason How the user dismissed it.
   */
  constructor(reason: DialogCancelReason) {
    super(`Dialog cancelled (${reason})`)
    this.name = 'DialogCancelledError'
    this.reason = reason
  }
}

/**
 * Tells whether an error comes from a dismissed confirm or prompt, to tell it apart from other
 * errors in a `catch`.
 * @param {unknown} error Caught error.
 * @returns {boolean} True when the user dismissed the dialog.
 */
export function isDialogCancelled(error: unknown): error is DialogCancelledError {
  return error instanceof DialogCancelledError
}

const queue = shallowReactive<DialogRequest[]>([])
let hosts = 0
let nextId = 1

/**
 * Accepts a string as the message, or the full options.
 * @template T
 * @param {T | string} options Options or message.
 * @returns {T} Options.
 */
function normalize<T extends DialogOptions>(options: T | string): T {
  return (typeof options === 'string' ? { message: options } : options) as T
}

/**
 * Adds a dialog to the queue and returns a promise settled by the host.
 * @param {DialogKind} kind Kind of dialog.
 * @param {PromptOptions} options Options of the dialog.
 * @returns {Promise<string | undefined>} Resolves with the prompt value, or undefined.
 */
function enqueue(kind: DialogKind, options: PromptOptions): Promise<string | undefined> {
  if (hosts === 0) {
    return Promise.reject(
      new Error('ConfirmHost is not mounted. Add <ConfirmHost /> once in your app.'),
    )
  }
  return new Promise((resolve, reject) => {
    const id = nextId++
    /**
     * Removes the request from the queue.
     * @returns {void}
     */
    const remove = (): void => {
      const index = queue.findIndex((request) => request.id === id)
      if (index >= 0) queue.splice(index, 1)
    }
    queue.push({
      id,
      kind,
      options,
      /**
       * Accepts the dialog.
       * @param {string | undefined} value Prompt value.
       * @returns {void}
       */
      resolve: (value) => {
        remove()
        resolve(value)
      },
      /**
       * Dismisses the dialog.
       * @param {DialogCancelReason} reason How it was dismissed.
       * @returns {void}
       */
      cancel: (reason) => {
        remove()
        reject(new DialogCancelledError(reason))
      },
    })
  })
}

/**
 * Shows a message with a single button. Resolves when the user closes it, however they do.
 * @param {DialogOptions | string} options Options, or just the message.
 * @returns {Promise<void>} Resolves once closed.
 */
export async function alert(options: DialogOptions | string): Promise<void> {
  await enqueue('alert', normalize(options)).catch((error: unknown) => {
    if (!isDialogCancelled(error)) throw error
  })
}

/**
 * Asks the user to confirm an action. Resolves when confirmed and rejects with a
 * {@link DialogCancelledError} when cancelled, with Escape or with a backdrop click.
 * @param {ConfirmOptions | string} options Options, or just the message.
 * @returns {Promise<void>} Resolves when confirmed.
 */
export async function confirm(options: ConfirmOptions | string): Promise<void> {
  await enqueue('confirm', normalize(options))
}

/**
 * Asks the user for a text. Resolves with it when confirmed, after `validate` accepts it, and
 * rejects with a {@link DialogCancelledError} when cancelled.
 * @param {PromptOptions | string} options Options, or just the message.
 * @returns {Promise<string>} The text entered.
 */
export async function prompt(options: PromptOptions | string): Promise<string> {
  return (await enqueue('prompt', normalize(options))) ?? ''
}

/**
 * Connects a host component to the queue of dialogs.
 * @returns {{ current: ComputedRef<DialogRequest | undefined>, unregister: () => void }} The dialog to show and a function to call when the host unmounts.
 */
export function registerHost(): {
  current: ComputedRef<DialogRequest | undefined>
  unregister: () => void
} {
  hosts += 1
  return {
    current: computed(() => queue[0]),
    /**
     * Disconnects the host, dismissing pending dialogs when it was the last one.
     * @returns {void}
     */
    unregister: () => {
      hosts -= 1
      if (hosts === 0) [...queue].forEach((request) => request.cancel('cancel'))
    },
  }
}
