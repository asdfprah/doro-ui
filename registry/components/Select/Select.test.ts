import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, type Component } from 'vue'
import MultiSelect from './MultiSelect.vue'
import Select from './Select.vue'

type Fruit = { id: number; name: string; disabled?: boolean }

const FRUITS: Fruit[] = [
  { id: 1, name: 'Manzana' },
  { id: 2, name: 'Plátano' },
  { id: 3, name: 'Naranja', disabled: true },
  { id: 4, name: 'Mango' },
]

const wrappers: VueWrapper[] = []

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
  vi.useRealTimers()
})

/**
 * Mounts a select keeping `modelValue` in sync like `v-model`.
 * @param {Component} component Select or MultiSelect.
 * @param {Record<string, unknown>} props Props, including the initial `modelValue`.
 * @param {Record<string, () => unknown>} [slots] Slots.
 * @returns {VueWrapper} Mounted select.
 */
function mountSelect(
  component: Component,
  props: Record<string, unknown>,
  slots: Record<string, () => unknown> = {},
) {
  const wrapper: VueWrapper = mount(component, {
    attachTo: document.body,
    props: {
      /**
       * Applies the new value, as `v-model` would.
       * @param {unknown} value New value.
       * @returns {Promise<void>} Resolves when the prop is updated.
       */
      'onUpdate:modelValue': (value: unknown) => wrapper.setProps({ modelValue: value }),
      ...props,
    },
    slots,
  })
  wrappers.push(wrapper)
  return wrapper
}

/**
 * Finds the combobox element.
 * @returns {HTMLElement} Combobox.
 */
function combobox(): HTMLElement {
  return document.querySelector('[role="combobox"]') as HTMLElement
}

/**
 * Lists the rendered options.
 * @returns {HTMLElement[]} Options.
 */
function options(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[role="option"]')]
}

/**
 * Text of the active option.
 * @returns {string | undefined} Its text.
 */
function active(): string | undefined {
  const id = combobox().getAttribute('aria-activedescendant')
  return id ? document.getElementById(id)?.textContent?.trim() : undefined
}

/**
 * Presses a key on the combobox.
 * @param {string} key Key name.
 * @returns {Promise<void>} Resolves after Vue updates.
 */
async function press(key: string): Promise<void> {
  combobox().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await flushPromises()
}

/**
 * Types into the searchable input.
 * @param {string} text Text to type.
 * @returns {Promise<void>} Resolves after Vue updates.
 */
async function type(text: string): Promise<void> {
  const input = combobox() as HTMLInputElement
  input.value = text
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
}

describe('Select', () => {
  it('renders a closed combobox with its placeholder', () => {
    mountSelect(Select, {
      modelValue: null,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      placeholder: 'Elige una fruta',
    })
    expect(combobox().getAttribute('aria-expanded')).toBe('false')
    expect(combobox().getAttribute('aria-haspopup')).toBe('listbox')
    expect(combobox().textContent?.trim()).toBe('Elige una fruta')
    expect(options()).toHaveLength(0)
  })

  it('opens the listbox on click with the first option active', async () => {
    mountSelect(Select, {
      modelValue: null,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
    })
    combobox().click()
    await flushPromises()
    const listbox = document.querySelector('[role="listbox"]')
    expect(combobox().getAttribute('aria-controls')).toBe(listbox?.id)
    expect(options().map((option) => option.textContent?.trim())).toEqual([
      'Manzana',
      'Plátano',
      'Naranja',
      'Mango',
    ])
    expect(options()[2]?.getAttribute('aria-disabled')).toBe('true')
    expect(active()).toBe('Manzana')
  })

  it('moves with the arrows skipping disabled options and chooses with Enter', async () => {
    const wrapper = mountSelect(Select, {
      modelValue: null,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
    })
    await press('ArrowDown')
    await press('ArrowDown')
    await press('ArrowDown')
    expect(active()).toBe('Mango')
    await press('Enter')
    expect(wrapper.emitted('update:modelValue')).toEqual([[4]])
    expect(options()).toHaveLength(0)
    expect(combobox().textContent?.trim()).toBe('Mango')
  })

  it('highlights the selected option when opening and jumps by typing', async () => {
    mountSelect(Select, { modelValue: 2, options: FRUITS, optionLabel: 'name', optionValue: 'id' })
    await press('ArrowDown')
    expect(active()).toBe('Plátano')
    expect(options()[1]?.getAttribute('aria-selected')).toBe('true')
    await press('m')
    expect(active()).toBe('Mango')
  })

  it('accepts plain values and accessor functions', async () => {
    const wrapper = mountSelect(Select, {
      modelValue: null,
      options: ['rojo', 'verde'],
      optionLabel: (color: string) => color.toUpperCase(),
    })
    combobox().click()
    await flushPromises()
    expect(options()[1]?.textContent?.trim()).toBe('VERDE')
    options()[1]?.click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toEqual([['verde']])
  })

  it('stores the whole option with returnObject and matches it by value', async () => {
    const wrapper = mountSelect(Select, {
      modelValue: { id: 1, name: 'Manzana' },
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      returnObject: true,
    })
    combobox().click()
    await flushPromises()
    expect(options()[0]?.getAttribute('aria-selected')).toBe('true')
    options()[3]?.click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toEqual([[FRUITS[3]]])
  })

  it('filters locally ignoring case and accents when searchable', async () => {
    const wrapper = mountSelect(Select, {
      modelValue: 1,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      searchable: true,
    })
    const input = combobox() as HTMLInputElement
    expect(input.tagName).toBe('INPUT')
    expect(input.value).toBe('Manzana')
    await type('PLATA')
    expect(options().map((option) => option.textContent?.trim())).toEqual(['Plátano'])
    await press('ArrowDown')
    await press('Enter')
    expect(wrapper.emitted('update:modelValue')).toEqual([[2]])
    expect(input.value).toBe('Plátano')
  })

  it('leaves filtering to the parent in remote mode and shows loading and empty states', async () => {
    vi.useFakeTimers()
    const wrapper = mountSelect(Select, {
      modelValue: null,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      searchable: true,
      remote: true,
      loading: true,
      searchDelay: 200,
    })
    combobox().click()
    await flushPromises()
    expect(wrapper.emitted('search')).toEqual([['']])
    expect(document.querySelector('[role="status"]')?.textContent).toContain('Loading')

    await type('man')
    expect(options()).toHaveLength(4)
    vi.advanceTimersByTime(250)
    expect(wrapper.emitted('search')).toEqual([[''], ['man']])

    await wrapper.setProps({ options: [], loading: false })
    expect(document.querySelector('[role="listbox"]')?.textContent?.trim()).toBe('No results')
  })

  it('does not search again when the list closes', async () => {
    vi.useFakeTimers()
    const wrapper = mountSelect(Select, {
      modelValue: null,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      searchable: true,
      remote: true,
      searchDelay: 200,
    })
    combobox().click()
    await flushPromises()
    await type('man')
    await press('Tab')
    vi.advanceTimersByTime(500)
    expect(wrapper.emitted('search')).toEqual([['']])
  })

  it('keeps the label of a selected option after the options change', async () => {
    const wrapper = mountSelect(Select, {
      modelValue: 4,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
    })
    await wrapper.setProps({ options: [] })
    expect(combobox().textContent?.trim()).toBe('Mango')
  })

  it('clears the selection and submits it with hidden inputs', async () => {
    const wrapper = mountSelect(Select, {
      modelValue: 1,
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      clearable: true,
      name: 'fruit',
    })
    expect(document.querySelector<HTMLInputElement>('input[type="hidden"]')?.value).toBe('1')
    document.querySelector<HTMLButtonElement>('button[aria-label="Clear"]')?.click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toEqual([[null]])
    expect(document.querySelector('input[type="hidden"]')).toBeNull()
  })

  it('renders custom prefix and suffix content without opening when its buttons are clicked', async () => {
    let created = 0
    mountSelect(
      Select,
      { modelValue: null, options: FRUITS, optionLabel: 'name', optionValue: 'id' },
      {
        /**
         * Renders an icon.
         * @returns {import('vue').VNode} Icon.
         */
        prefix: () => h('span', { class: 'icon' }, '🍎'),
        /**
         * Renders an action button.
         * @returns {import('vue').VNode} Button.
         */
        suffix: () =>
          h('button', { type: 'button', class: 'create', onClick: () => (created += 1) }, '+'),
      },
    )
    expect(document.querySelector('.icon')).not.toBeNull()
    document.querySelector<HTMLButtonElement>('.create')?.click()
    await flushPromises()
    expect(created).toBe(1)
    expect(options()).toHaveLength(0)
  })

  it('does not open when disabled', async () => {
    mountSelect(Select, { modelValue: null, options: FRUITS, disabled: true })
    combobox().click()
    await press('ArrowDown')
    expect(options()).toHaveLength(0)
    expect(combobox().getAttribute('aria-disabled')).toBe('true')
    expect(combobox().getAttribute('tabindex')).toBe('-1')
  })
})

describe('MultiSelect', () => {
  it('toggles options keeping the list open and shows them as chips', async () => {
    const wrapper = mountSelect(MultiSelect, {
      modelValue: [1],
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
    })
    combobox().click()
    await flushPromises()
    expect(document.querySelector('[role="listbox"]')?.getAttribute('aria-multiselectable')).toBe(
      'true',
    )
    options()[1]?.click()
    await flushPromises()
    options()[0]?.click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toEqual([[[1, 2]], [[2]]])
    expect(options()).toHaveLength(4)
    expect(document.querySelector('[aria-label="Remove Plátano"]')).not.toBeNull()
  })

  it('removes chips with their button and the last one with Backspace', async () => {
    const wrapper = mountSelect(MultiSelect, {
      modelValue: [1, 2, 4],
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
    })
    document.querySelector<HTMLButtonElement>('[aria-label="Remove Manzana"]')?.click()
    await flushPromises()
    await press('Backspace')
    expect(wrapper.emitted('update:modelValue')).toEqual([[[2, 4]], [[2]]])
  })

  it('clears every value and submits each one with a hidden input', async () => {
    const wrapper = mountSelect(MultiSelect, {
      modelValue: [1, 4],
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      clearable: true,
      name: 'fruits',
    })
    const hidden = [...document.querySelectorAll<HTMLInputElement>('input[type="hidden"]')]
    expect(hidden.map((input) => input.value)).toEqual(['1', '4'])
    document.querySelector<HTMLButtonElement>('button[aria-label="Clear"]')?.click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toEqual([[[]]])
  })

  it('searches and selects with the keyboard', async () => {
    const wrapper = mountSelect(MultiSelect, {
      modelValue: [],
      options: FRUITS,
      optionLabel: 'name',
      optionValue: 'id',
      searchable: true,
    })
    await type('ma')
    expect(options().map((option) => option.textContent?.trim())).toEqual(['Manzana', 'Mango'])
    await press('ArrowDown')
    await press('Enter')
    expect(wrapper.emitted('update:modelValue')).toEqual([[[4]]])
    expect((combobox() as HTMLInputElement).value).toBe('')
  })
})
