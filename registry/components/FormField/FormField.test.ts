import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, type PropType } from 'vue'
import { useFormField, type FormFieldState } from '@doro/composables/useFormField'
import FormField from './FormField.vue'

const Probe = defineComponent({
  props: {
    group: { type: Boolean, default: false },
    onState: { type: Function as PropType<(state: FormFieldState | null) => void>, required: true },
  },
  /**
   * Reports the field state and renders a native input bound to it.
   * @param {{ group: boolean, onState: (state: FormFieldState | null) => void }} props Probe props.
   * @returns {() => import('vue').VNode} Render function.
   */
  setup(props) {
    const field = useFormField()
    if (props.group) field?.markAsGroup()
    return () => {
      props.onState(field?.state.value ?? null)
      return h('input', { id: field?.state.value.controlId })
    }
  },
})

/**
 * Mounts a form field around the probe control and captures the last state it received.
 * @param {Record<string, unknown>} props Form field props.
 * @param {boolean} [group] Whether the probe registers as a group of controls.
 * @returns {{ wrapper: import('@vue/test-utils').VueWrapper, state: () => FormFieldState | null }} Mounted field and state getter.
 */
function mountField(props: Record<string, unknown>, group = false) {
  let last: FormFieldState | null = null
  const wrapper = mount(FormField, {
    props,
    slots: {
      /**
       * Renders the probe control.
       * @returns {import('vue').VNode} Probe.
       */
      default: () =>
        h(Probe, {
          group,
          /**
           * Stores the state received by the probe.
           * @param {FormFieldState | null} state Field state.
           * @returns {void}
           */
          onState: (state: FormFieldState | null) => {
            last = state
          },
        }),
    },
  })
  return { wrapper, state: () => last }
}

describe('FormField', () => {
  it('connects the label, description and error with the control', () => {
    const { wrapper, state } = mountField({
      label: 'Correo',
      description: 'Lo usaremos para avisarte',
      error: 'Correo inválido',
    })
    const label = wrapper.get('label')
    const control = wrapper.get('input')
    const description = wrapper.get('p:not([role])')
    const error = wrapper.get('[role="alert"]')

    expect(label.text()).toBe('Correo')
    expect(label.attributes('for')).toBe(control.attributes('id'))
    expect(description.text()).toBe('Lo usaremos para avisarte')
    expect(error.text()).toBe('Correo inválido')
    expect(state()).toEqual({
      controlId: control.attributes('id'),
      labelId: label.attributes('id'),
      describedBy: `${description.attributes('id')} ${error.attributes('id')}`,
      invalid: true,
      disabled: false,
      required: false,
    })
    expect(wrapper.attributes('data-invalid')).toBe('true')
  })

  it.each([null, undefined, ''])('renders no label when the label is %s', (label) => {
    const { wrapper, state } = mountField({ label })
    expect(wrapper.find('label').exists()).toBe(false)
    expect(state()?.labelId).toBeUndefined()
  })

  it('renders only the parts that have text', () => {
    const { wrapper, state } = mountField({ label: 'Nombre' })
    expect(wrapper.findAll('p')).toHaveLength(0)
    expect(state()?.describedBy).toBeUndefined()
    expect(state()?.invalid).toBe(false)
    expect(wrapper.attributes('data-invalid')).toBeUndefined()
  })

  it('marks required fields with a hidden indicator and shares required and disabled', () => {
    const { wrapper, state } = mountField({ label: 'Nombre', required: true, disabled: true })
    expect(wrapper.get('label span').attributes('aria-hidden')).toBe('true')
    expect(state()).toMatchObject({ required: true, disabled: true })
    expect(wrapper.attributes('data-disabled')).toBe('true')
  })

  it('uses the given id for the control', () => {
    const { wrapper } = mountField({ label: 'Nombre', id: 'name' })
    expect(wrapper.get('input').attributes('id')).toBe('name')
    expect(wrapper.get('label').attributes('for')).toBe('name')
  })

  it('names a group of controls through its id instead of for', async () => {
    const { wrapper, state } = mountField({ label: 'Intereses' }, true)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('label').attributes('for')).toBeUndefined()
    expect(state()?.labelId).toBe(wrapper.get('label').attributes('id'))
  })

  it('lets extra classes win over the default ones', () => {
    const { wrapper } = mountField({ class: 'gap-4' })
    expect(wrapper.classes()).toContain('gap-4')
    expect(wrapper.classes()).not.toContain('gap-1.5')
  })
})
