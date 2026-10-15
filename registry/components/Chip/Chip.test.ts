import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Chip from './Chip.vue'

describe('Chip', () => {
  it('renders an inline element with its content and no interactive role', () => {
    const wrapper = mount(Chip, { slots: { default: 'Activo' } })
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.text()).toBe('Activo')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.attributes('tabindex')).toBeUndefined()
  })

  it('applies the default color, variant and size', () => {
    const wrapper = mount(Chip)
    expect(wrapper.attributes('data-variant')).toBe('soft')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'rounded-full',
        '[--chip:var(--color-foreground)]',
        'bg-(--chip)/12',
        'h-6',
      ]),
    )
  })

  it('applies the chosen color, variant and size', () => {
    const wrapper = mount(Chip, { props: { color: 'success', variant: 'solid', size: 'lg' } })
    expect(wrapper.attributes('data-variant')).toBe('solid')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['[--chip:var(--color-success)]', 'bg-(--chip)', 'h-7']),
    )
  })

  it('lets extra classes win over the default ones', () => {
    const wrapper = mount(Chip, { props: { class: { 'rounded-md': true, 'px-4': true } } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['rounded-md', 'px-4']))
    expect(wrapper.classes()).not.toContain('rounded-full')
    expect(wrapper.classes()).not.toContain('px-2.5')
  })

  it('renders icons and actions placed in its content and forwards attributes', () => {
    const wrapper = mount(Chip, {
      attrs: { title: 'Estado' },
      slots: { default: '<i>•</i>Activo<button>×</button>' },
    })
    expect(wrapper.text()).toBe('•Activo×')
    expect(wrapper.find('button').exists()).toBe(true)
    expect(wrapper.attributes('title')).toBe('Estado')
  })
})
