import { mount } from '@vue/test-utils'
import { defineComponent, h, type SetupContext } from 'vue'
import { describe, expect, it } from 'vitest'
import Link from './Link.vue'

const RouterLink = defineComponent({
  name: 'RouterLink',
  props: { to: { type: [String, Object], required: true } },
  /**
   * Renders an anchor that marks itself as rendered by the router.
   * @param {{ to: string | object }} props Route props.
   * @param {SetupContext} context Setup context with the slots.
   * @returns {() => VNode} Render function.
   */
  setup(props, { slots }: SetupContext) {
    return () =>
      h(
        'a',
        { href: typeof props.to === 'string' ? props.to : '/resolved', 'data-router': '' },
        slots.default?.(),
      )
  },
})

describe('Link', () => {
  it('renders an underlined anchor with the default color', () => {
    const wrapper = mount(Link, { props: { href: '/docs' }, slots: { default: 'Docs' } })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/docs')
    expect(wrapper.text()).toBe('Docs')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['underline', '[--link:var(--color-primary-700)]']),
    )
  })

  it('applies the chosen color and underline', () => {
    const wrapper = mount(Link, { props: { href: '#', color: 'danger', underline: 'hover' } })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        '[--link:var(--color-danger-700)]',
        'no-underline',
        'hover:underline',
      ]),
    )
    expect(wrapper.classes()).not.toContain('underline')
  })

  it('takes the look of a Button', () => {
    const wrapper = mount(Link, {
      props: { href: '#', appearance: 'button', variant: 'outline', size: 'sm', color: 'accent' },
    })
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['[--btn:var(--color-accent)]', 'border', 'h-8']),
    )
    expect(wrapper.classes()).not.toContain('underline')
  })

  it('opens external links in a new tab safely, with an icon and a text for screen readers', () => {
    const wrapper = mount(Link, {
      props: { href: 'https://vuejs.org', external: true },
      slots: { default: 'Vue' },
    })
    expect(wrapper.attributes('target')).toBe('_blank')
    expect(wrapper.attributes('rel')).toBe('noopener noreferrer')
    expect(wrapper.find('svg').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('.sr-only').text()).toBe('(opens in a new tab)')
  })

  it('accepts another text for the new tab notice', () => {
    const wrapper = mount(Link, {
      props: { href: 'https://vuejs.org', external: true, newTabLabel: '(nueva pestaña)' },
    })
    expect(wrapper.find('.sr-only').text()).toBe('(nueva pestaña)')
  })

  it('does not open internal links in a new tab', () => {
    const wrapper = mount(Link, { props: { href: '/docs' } })
    expect(wrapper.attributes('target')).toBeUndefined()
    expect(wrapper.attributes('rel')).toBeUndefined()
    expect(wrapper.find('svg').exists()).toBe(false)
  })

  it('removes the URL and marks the link as disabled', () => {
    const wrapper = mount(Link, { props: { href: '/docs', disabled: true, external: true } })
    expect(wrapper.attributes('href')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    expect(wrapper.attributes('role')).toBe('link')
    expect(wrapper.attributes('target')).toBeUndefined()
    expect(wrapper.find('svg').exists()).toBe(false)
  })

  it('passes native attributes to the anchor', () => {
    const wrapper = mount(Link, { props: { href: '/file.pdf' }, attrs: { download: 'file.pdf' } })
    expect(wrapper.attributes('download')).toBe('file.pdf')
  })

  it('renders the app RouterLink when there is one', () => {
    const wrapper = mount(Link, {
      props: { to: { name: 'home' } },
      global: { components: { RouterLink } },
    })
    expect(wrapper.attributes('data-router')).toBe('')
    expect(wrapper.attributes('href')).toBe('/resolved')
    expect(wrapper.classes()).toContain('underline')
  })

  it('falls back to a plain link to the path without a router', () => {
    const wrapper = mount(Link, { props: { to: '/about' } })
    expect(wrapper.attributes('href')).toBe('/about')
    expect(wrapper.attributes('data-router')).toBeUndefined()
  })

  it('does not use the router when disabled', () => {
    const wrapper = mount(Link, {
      props: { to: '/about', disabled: true },
      global: { components: { RouterLink } },
    })
    expect(wrapper.attributes('data-router')).toBeUndefined()
    expect(wrapper.attributes('href')).toBeUndefined()
  })

  it('lets extra classes win over the default ones', () => {
    const wrapper = mount(Link, { props: { href: '#', class: 'font-bold' } })
    expect(wrapper.classes()).toContain('font-bold')
    expect(wrapper.classes()).not.toContain('font-medium')
  })
})
