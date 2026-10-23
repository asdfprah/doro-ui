import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Spinner from './Spinner.vue'

describe('Spinner', () => {
  it('is a status region with a hidden icon and a label for screen readers', () => {
    const wrapper = mount(Spinner)
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.sr-only').text()).toBe('Loading')
  })

  it('uses the given label and size', () => {
    const wrapper = mount(Spinner, { props: { label: 'Guardando', size: 'lg' } })
    expect(wrapper.text()).toBe('Guardando')
    expect(wrapper.find('svg').classes()).toContain('size-5')
  })

  it('lets extra classes win over the default ones', () => {
    const wrapper = mount(Spinner, { props: { class: ['text-danger', { 'items-start': true }] } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['text-danger', 'items-start']))
    expect(wrapper.classes()).not.toContain('items-center')
  })
})
