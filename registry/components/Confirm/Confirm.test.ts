import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, ref } from 'vue'
import { alert, confirm, DialogCancelledError, isDialogCancelled, prompt } from './confirm'
import ConfirmHost from './ConfirmHost.vue'

let host: VueWrapper | undefined

/**
 * Lets a dialog stay open until the host unmounts, ignoring its cancellation then.
 * @param {Promise<unknown>} promise Dialog promise.
 * @returns {void}
 */
function leaveOpen(promise: Promise<unknown>): void {
  promise.catch(() => undefined)
}

afterEach(() => {
  vi.restoreAllMocks()
  host?.unmount()
  host = undefined
  document.body.innerHTML = ''
})

/**
 * Mounts the dialog host.
 * @param {Record<string, unknown>} [props] Host props.
 * @returns {void}
 */
function mountHost(props: Record<string, unknown> = {}): void {
  host = mount(ConfirmHost, { props, attachTo: document.body })
}

/**
 * Finds the shown dialog.
 * @returns {HTMLDialogElement | null} The dialog.
 */
function dialog(): HTMLDialogElement | null {
  return document.querySelector('dialog')
}

/**
 * Clicks a dialog button by its text.
 * @param {string} text Button text.
 * @returns {Promise<void>} Resolves after the click is handled.
 */
async function click(text: string): Promise<void> {
  const button = [...(dialog()?.querySelectorAll('button') ?? [])].find(
    (candidate) => candidate.textContent?.trim() === text,
  )
  button?.click()
  await flushPromises()
}

/**
 * Settles a promise into a description of its outcome.
 * @param {Promise<unknown>} promise Promise to observe.
 * @returns {Promise<string>} `resolved:<value>` or `rejected:<reason>`.
 */
function outcome(promise: Promise<unknown>): Promise<string> {
  return promise.then(
    (value) => `resolved:${value ?? ''}`,
    (error: unknown) => `rejected:${isDialogCancelled(error) ? error.reason : String(error)}`,
  )
}

describe('confirm', () => {
  it('fails clearly when no host is mounted', async () => {
    await expect(confirm('¿Seguro?')).rejects.toThrow('ConfirmHost is not mounted')
  })

  it('shows an alertdialog named by its title and described by its message', async () => {
    mountHost()
    leaveOpen(confirm({ title: '¿Eliminar factura?', message: 'No se puede deshacer.' }))
    await flushPromises()
    const element = dialog()
    expect(element?.getAttribute('role')).toBe('alertdialog')
    expect(element?.getAttribute('aria-labelledby')).toBeTruthy()
    expect(
      document.getElementById(element?.getAttribute('aria-describedby') ?? '')?.textContent?.trim(),
    ).toBe('No se puede deshacer.')
  })

  it('resolves when confirmed and rejects with the reason when cancelled', async () => {
    mountHost()
    const accepted = outcome(confirm('¿Seguro?'))
    await flushPromises()
    await click('Confirm')
    expect(await accepted).toBe('resolved:')

    const cancelled = outcome(confirm('¿Seguro?'))
    await flushPromises()
    await click('Cancel')
    expect(await cancelled).toBe('rejected:cancel')

    const escaped = outcome(confirm('¿Seguro?'))
    await flushPromises()
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(await escaped).toBe('rejected:escape')
  })

  it('rejects with a DialogCancelledError', async () => {
    mountHost()
    const result = confirm('¿Seguro?').catch((error: unknown) => error)
    await flushPromises()
    await click('Cancel')
    expect(await result).toBeInstanceOf(DialogCancelledError)
  })

  it('shows queued dialogs one at a time, each with its own answer', async () => {
    mountHost()
    const first = outcome(confirm('Primero'))
    const second = outcome(confirm('Segundo'))
    await flushPromises()
    expect(dialog()?.textContent).toContain('Primero')
    await click('Cancel')
    expect(dialog()?.textContent).toContain('Segundo')
    await click('Confirm')
    expect([await first, await second]).toEqual(['rejected:cancel', 'resolved:'])
  })

  it('shows the whole queue when the browser fires the close event later, as real browsers do', async () => {
    vi.spyOn(HTMLDialogElement.prototype, 'close').mockImplementation(function (
      this: HTMLDialogElement,
    ) {
      this.removeAttribute('open')
      setTimeout(() => this.dispatchEvent(new Event('close')), 0)
    })
    mountHost()
    const results = [confirm('Uno'), confirm('Dos'), alert('Tres')].map(outcome)

    for (const [message, button] of [
      ['Uno', 'Confirm'],
      ['Dos', 'Cancel'],
      ['Tres', 'OK'],
    ] as const) {
      await new Promise((resolve) => setTimeout(resolve, 10))
      await flushPromises()
      expect(dialog()?.open).toBe(true)
      expect(dialog()?.textContent).toContain(message)
      await click(button)
    }
    expect(await Promise.all(results)).toEqual(['resolved:', 'rejected:cancel', 'resolved:'])
  })

  it('focuses Cancel first for destructive confirmations', async () => {
    mountHost()
    leaveOpen(confirm({ message: 'Borrar todo', color: 'danger', confirmLabel: 'Borrar' }))
    await flushPromises()
    const buttons = [...(dialog()?.querySelectorAll('button') ?? [])]
    expect(buttons.map((button) => button.hasAttribute('autofocus'))).toEqual([true, false])
    expect(buttons[1]?.textContent?.trim()).toBe('Borrar')
  })

  it('renders custom content that the caller reads afterwards', async () => {
    mountHost()
    const remember = ref(false)
    const result = confirm({
      message: '¿Continuar?',
      /**
       * Renders a checkbox bound to the caller's ref.
       * @returns {import('vue').VNode} Checkbox.
       */
      content: () =>
        h('input', {
          type: 'checkbox',
          class: 'remember',
          /**
           * Stores the checkbox state.
           * @param {Event} event Change event.
           * @returns {void}
           */
          onChange: (event: Event) => {
            remember.value = (event.target as HTMLInputElement).checked
          },
        }),
    })
    await flushPromises()
    const checkbox = dialog()?.querySelector<HTMLInputElement>('.remember')
    checkbox?.click()
    await click('Confirm')
    await result
    expect(remember.value).toBe(true)
  })

  it('uses the texts configured in the host', async () => {
    mountHost({ confirmLabel: 'Aceptar', cancelLabel: 'Volver', okLabel: 'Entendido' })
    leaveOpen(confirm('¿Seguro?'))
    await flushPromises()
    expect(
      [...(dialog()?.querySelectorAll('button') ?? [])].map((button) => button.textContent?.trim()),
    ).toEqual(['Volver', 'Aceptar'])
  })

  it('dismisses pending dialogs when the host unmounts', async () => {
    mountHost()
    const pending = outcome(confirm('¿Seguro?'))
    await flushPromises()
    host?.unmount()
    host = undefined
    expect(await pending).toBe('rejected:cancel')
  })

  it('shows each dialog once when more than one host is mounted, moving to the next host', async () => {
    mountHost()
    const second = mount(ConfirmHost, { attachTo: document.body })
    const pending = outcome(confirm('¿Seguro?'))
    await flushPromises()
    expect(document.querySelectorAll('dialog')).toHaveLength(1)
    host?.unmount()
    host = undefined
    await flushPromises()
    expect(document.querySelectorAll('dialog')).toHaveLength(1)
    await click('Confirm')
    expect(await pending).toBe('resolved:')
    second.unmount()
  })

  it('does not count a host that was never mounted', async () => {
    const { renderToString } = await import('vue/server-renderer')
    const { createSSRApp } = await import('vue')
    await renderToString(createSSRApp(ConfirmHost))
    expect(await outcome(confirm('¿Seguro?'))).toMatch(
      /^rejected:Error: ConfirmHost is not mounted/,
    )
  })
})

describe('alert', () => {
  it('resolves when closed with its button or with Escape', async () => {
    mountHost()
    const ok = outcome(alert({ title: 'Guardado', message: 'Listo' }))
    await flushPromises()
    expect(
      [...(dialog()?.querySelectorAll('button') ?? [])].map((button) => button.textContent?.trim()),
    ).toEqual(['OK'])
    await click('OK')
    expect(await ok).toBe('resolved:')

    const escaped = outcome(alert('Listo'))
    await flushPromises()
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }))
    expect(await escaped).toBe('resolved:')
  })
})

describe('prompt', () => {
  it('resolves with the text after validation and rejects when cancelled', async () => {
    mountHost()
    const result = outcome(
      prompt({
        message: 'Escribe ELIMINAR para confirmar',
        label: 'Confirmación',
        defaultValue: 'elim',
        /**
         * Accepts only the exact word.
         * @param {string} value Text entered.
         * @returns {string | null} Error message, or null when valid.
         */
        validate: (value: string) => (value === 'ELIMINAR' ? null : 'Escribe ELIMINAR'),
      }),
    )
    await flushPromises()
    const input = dialog()?.querySelector('input') as HTMLInputElement
    expect(input.value).toBe('elim')
    expect(input.hasAttribute('autofocus')).toBe(true)

    dialog()
      ?.querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }))
    await flushPromises()
    expect(dialog()?.querySelector('[role="alert"]')?.textContent).toBe('Escribe ELIMINAR')

    input.value = 'ELIMINAR'
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertText' }))
    dialog()
      ?.querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }))
    expect(await result).toBe('resolved:ELIMINAR')

    const cancelled = outcome(prompt('Nombre'))
    await flushPromises()
    await click('Cancel')
    expect(await cancelled).toBe('rejected:cancel')
  })
})
