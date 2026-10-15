import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Button from './Button.vue'

describe('Button', () => {
  it('renders a native button of type button with its content', () => {
    const wrapper = mount(Button, { slots: { default: 'Guardar' } })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.text()).toBe('Guardar')
  })

  it('accepts the other native types', () => {
    expect(mount(Button, { props: { type: 'submit' } }).attributes('type')).toBe('submit')
  })

  it('applies the default color, variant and size', () => {
    const wrapper = mount(Button)
    expect(wrapper.attributes('data-variant')).toBe('solid')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['bg-(--btn)', '[--btn:var(--color-primary)]', 'h-10']),
    )
  })

  it('applies the chosen color, variant and size', () => {
    const wrapper = mount(Button, { props: { color: 'danger', variant: 'outline', size: 'sm' } })
    expect(wrapper.attributes('data-variant')).toBe('outline')
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['[--btn:var(--color-danger)]', 'border-(--btn)/60', 'h-8']),
    )
    expect(wrapper.classes()).not.toContain('bg-(--btn)')
  })

  it('lets extra classes win over the default ones', () => {
    const wrapper = mount(Button, { props: { class: 'w-full px-8' } })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['w-full', 'px-8']))
    expect(wrapper.classes()).not.toContain('px-4')
  })

  it('emits click and forwards other attributes', async () => {
    const wrapper = mount(Button, { attrs: { 'aria-label': 'Cerrar', id: 'close' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(wrapper.attributes('aria-label')).toBe('Cerrar')
    expect(wrapper.attributes('id')).toBe('close')
  })

  it('renders the leading and trailing slots around the content', () => {
    const wrapper = mount(Button, {
      slots: { leading: '<i>L</i>', default: 'Texto', trailing: '<i>T</i>' },
    })
    expect(wrapper.text()).toBe('LTextoT')
  })

  describe('disabled', () => {
    it('disables the native button and does not emit click', async () => {
      const wrapper = mount(Button, { props: { disabled: true } })
      expect(wrapper.attributes('disabled')).toBeDefined()
      expect(wrapper.attributes('aria-disabled')).toBe('true')
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })
  })

  describe('loading', () => {
    it('shows a spinner next to the content instead of the leading slot', () => {
      const wrapper = mount(Button, {
        props: { loading: true, loadingLabel: 'Guardando' },
        slots: { leading: '<i class="icon">L</i>', default: 'Guardar' },
      })
      expect(wrapper.find('[role="status"]').text()).toBe('Guardando')
      expect(wrapper.find('.icon').exists()).toBe(false)
      expect(wrapper.text()).toContain('Guardar')
    })

    it('is marked busy and aria-disabled but stays focusable', () => {
      const wrapper = mount(Button, { props: { loading: true }, attachTo: document.body })
      expect(wrapper.attributes('aria-busy')).toBe('true')
      expect(wrapper.attributes('aria-disabled')).toBe('true')
      expect(wrapper.attributes('disabled')).toBeUndefined()
      ;(wrapper.element as HTMLButtonElement).focus()
      expect(document.activeElement).toBe(wrapper.element)
      wrapper.unmount()
    })

    it('ignores clicks and does not submit its form', async () => {
      let submitted = 0
      const wrapper = mount(
        {
          /**
           * Renders a form with a loading submit button.
           * @returns {import('vue').VNode} Form element.
           */
          render: () =>
            h(
              'form',
              {
                /**
                 * Counts submissions and stops the navigation.
                 * @param {Event} event Submit event.
                 * @returns {void}
                 */
                onSubmit: (event: Event) => {
                  event.preventDefault()
                  submitted += 1
                },
              },
              [h(Button, { type: 'submit', loading: true }, () => 'Enviar')],
            ),
        },
        { attachTo: document.body },
      )
      const button = wrapper.findComponent(Button)
      await button.trigger('click')
      expect(button.emitted('click')).toBeUndefined()
      expect(submitted).toBe(0)
      wrapper.unmount()
    })

    it('does not render the spinner when not loading', () => {
      const wrapper = mount(Button)
      expect(wrapper.find('[role="status"]').exists()).toBe(false)
      expect(wrapper.attributes('aria-busy')).toBeUndefined()
      expect(wrapper.attributes('aria-disabled')).toBeUndefined()
    })
  })
})
