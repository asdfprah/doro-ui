import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Label from './Label.vue'
import Subtitle from './Subtitle.vue'
import Text from './Text.vue'
import Title from './Title.vue'

describe('Title', () => {
  it('renders the heading level with a size that follows it', () => {
    const h2 = mount(Title, { slots: { default: 'Perfil' } })
    expect(h2.element.tagName).toBe('H2')
    expect(h2.classes()).toContain('text-2xl')
    const h4 = mount(Title, { props: { level: 4 } })
    expect(h4.element.tagName).toBe('H4')
    expect(h4.classes()).toContain('text-lg')
  })

  it('separates the visual size from the level', () => {
    const wrapper = mount(Title, { props: { level: 1, size: 'md', class: 'text-primary' } })
    expect(wrapper.element.tagName).toBe('H1')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['text-base', 'text-primary']))
    expect(wrapper.classes()).not.toContain('text-foreground')
  })
})

describe('Subtitle', () => {
  it('renders a muted paragraph', () => {
    const wrapper = mount(Subtitle, { props: { size: 'sm' }, slots: { default: 'Datos' } })
    expect(wrapper.element.tagName).toBe('P')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['text-muted-foreground', 'text-sm']))
  })
})

describe('Text', () => {
  it('renders the chosen element, size and tone', () => {
    const wrapper = mount(Text, { props: { as: 'span', size: 'xs', tone: 'muted' } })
    expect(wrapper.element.tagName).toBe('SPAN')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['text-xs', 'text-muted-foreground']))
    expect(mount(Text).element.tagName).toBe('P')
  })
})

describe('Label', () => {
  it('renders a label with native attributes and an optional hidden required indicator', () => {
    const wrapper = mount(Label, {
      props: { required: true },
      attrs: { for: 'email' },
      slots: { default: 'Correo' },
    })
    expect(wrapper.element.tagName).toBe('LABEL')
    expect(wrapper.attributes('for')).toBe('email')
    expect(wrapper.get('span').attributes('aria-hidden')).toBe('true')
    expect(mount(Label).find('span').exists()).toBe(false)
  })
})
