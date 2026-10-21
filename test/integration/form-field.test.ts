import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Checkbox from '@doro/components/Checkbox/Checkbox.vue'
import CheckboxGroup from '@doro/components/CheckboxGroup/CheckboxGroup.vue'
import FormField from '@doro/components/FormField/FormField.vue'
import Input from '@doro/components/Input/Input.vue'
import Select from '@doro/components/Select/Select.vue'
import Textarea from '@doro/components/Textarea/Textarea.vue'
import Radio from '@doro/components/RadioGroup/Radio.vue'
import RadioGroup from '@doro/components/RadioGroup/RadioGroup.vue'
import Switch from '@doro/components/Switch/Switch.vue'

describe('FormField with a Checkbox', () => {
  it('names, describes and invalidates the checkbox input', () => {
    const wrapper = mount(FormField, {
      props: {
        label: 'Boletín',
        description: 'Un correo por semana',
        error: 'Requerido',
        required: true,
      },
      slots: {
        /**
         * Renders the checkbox.
         * @returns {import('vue').VNode} Checkbox.
         */
        default: () => h(Checkbox, null, () => 'Recibir el boletín'),
      },
    })
    const input = wrapper.get('input')
    const label = wrapper.get('label[for]')
    const [description, error] = wrapper.findAll('p')

    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-describedby')).toBe(
      `${description?.attributes('id')} ${error?.attributes('id')}`,
    )
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('required')).toBeDefined()
  })

  it('disables the checkbox and keeps an explicit id', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Boletín', disabled: true },
      slots: {
        /**
         * Renders a checkbox with its own id.
         * @returns {import('vue').VNode} Checkbox.
         */
        default: () => h(Checkbox, { id: 'news' }),
      },
    })
    expect(wrapper.get('input').attributes('id')).toBe('news')
    expect(wrapper.get('input').attributes('disabled')).toBeDefined()
  })
})

describe('FormField with a CheckboxGroup', () => {
  it('names and describes the group and marks every checkbox as invalid', async () => {
    const wrapper = mount(FormField, {
      props: { label: 'Intereses', description: 'Elige al menos uno', error: 'Requerido' },
      slots: {
        /**
         * Renders a group with two checkboxes.
         * @returns {import('vue').VNode} Checkbox group.
         */
        default: () =>
          h(CheckboxGroup, null, () => [
            h(Checkbox, { value: 'a' }, () => 'A'),
            h(Checkbox, { value: 'b' }, () => 'B'),
          ]),
      },
    })
    await wrapper.vm.$nextTick()
    const label = wrapper.get('label')
    const group = wrapper.get('[role="group"]')
    const inputs = wrapper.findAll('input')

    expect(label.attributes('for')).toBeUndefined()
    expect(group.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(group.attributes('aria-describedby')).toBeDefined()
    expect(inputs.map((input) => input.attributes('aria-invalid'))).toEqual(['true', 'true'])
    expect(inputs.map((input) => input.attributes('id'))).toEqual([undefined, undefined])
  })

  it('has no aria-labelledby when the field has no label', () => {
    const wrapper = mount(FormField, {
      props: { label: null },
      slots: {
        /**
         * Renders an empty group.
         * @returns {import('vue').VNode} Checkbox group.
         */
        default: () => h(CheckboxGroup),
      },
    })
    expect(wrapper.find('label').exists()).toBe(false)
    expect(wrapper.get('[role="group"]').attributes('aria-labelledby')).toBeUndefined()
  })
})

describe('FormField with a Switch', () => {
  it('names, describes, invalidates and disables the switch input', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Notificaciones', error: 'Requerido', required: true, disabled: true },
      slots: {
        /**
         * Renders the switch.
         * @returns {import('vue').VNode} Switch.
         */
        default: () => h(Switch, null, () => 'Activar'),
      },
    })
    const input = wrapper.get('input[role="switch"]')
    expect(wrapper.get('label[for]').attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-describedby')).toBe(
      wrapper.get('[role="alert"]').attributes('id'),
    )
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('disabled')).toBeDefined()
  })
})

describe('FormField with a RadioGroup', () => {
  it('names, describes and invalidates the group and requires a selection', async () => {
    const wrapper = mount(FormField, {
      props: {
        label: 'Plan',
        description: 'Puedes cambiarlo luego',
        error: 'Elige uno',
        required: true,
      },
      slots: {
        /**
         * Renders a radio group with two options.
         * @returns {import('vue').VNode} Radio group.
         */
        default: () =>
          h(RadioGroup, { modelValue: undefined }, () => [
            h(Radio, { value: 'free' }, () => 'Gratis'),
            h(Radio, { value: 'pro' }, () => 'Pro'),
          ]),
      },
    })
    await wrapper.vm.$nextTick()
    const label = wrapper.get('label')
    const group = wrapper.get('[role="radiogroup"]')
    const inputs = wrapper.findAll('input')

    expect(label.attributes('for')).toBeUndefined()
    expect(group.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(group.attributes('aria-describedby')?.split(' ')).toHaveLength(2)
    expect(group.attributes('aria-invalid')).toBe('true')
    expect(group.attributes('aria-required')).toBe('true')
    expect(inputs.every((input) => input.attributes('required') !== undefined)).toBe(true)
  })
})

describe('FormField with an Input', () => {
  it('names, describes, invalidates and requires the input', () => {
    const wrapper = mount(FormField, {
      props: {
        label: 'Correo',
        description: 'Nunca lo compartimos',
        error: 'Correo inválido',
        required: true,
      },
      slots: {
        /**
         * Renders the input.
         * @returns {import('vue').VNode} Input.
         */
        default: () => h(Input, { type: 'email', modelValue: '' }),
      },
    })
    const input = wrapper.get('input')
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
    expect(input.attributes('aria-describedby')?.split(' ')).toHaveLength(2)
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('required')).toBeDefined()
    expect(wrapper.findComponent(Input).attributes('data-invalid')).toBe('true')
  })
})

describe('FormField with a Textarea', () => {
  it('names, describes, invalidates, requires and disables the textarea', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Comentario', error: 'Muy corto', required: true, disabled: true },
      slots: {
        /**
         * Renders the textarea.
         * @returns {import('vue').VNode} Textarea.
         */
        default: () => h(Textarea, { modelValue: '', autosize: true }),
      },
    })
    const textarea = wrapper.get('textarea')
    expect(wrapper.get('label').attributes('for')).toBe(textarea.attributes('id'))
    expect(textarea.attributes('aria-describedby')).toBe(
      wrapper.get('[role="alert"]').attributes('id'),
    )
    expect(textarea.attributes('aria-invalid')).toBe('true')
    expect(textarea.attributes('required')).toBeDefined()
    expect(textarea.attributes('disabled')).toBeDefined()
  })
})

describe('FormField with a Select', () => {
  it('names a select-only combobox through aria-labelledby', async () => {
    const wrapper = mount(FormField, {
      props: { label: 'Fruta', error: 'Requerida', required: true },
      slots: {
        /**
         * Renders the select.
         * @returns {import('vue').VNode} Select.
         */
        default: () => h(Select, { modelValue: null, options: ['Manzana'] }),
      },
    })
    await wrapper.vm.$nextTick()
    const combobox = wrapper.get('[role="combobox"]')
    const label = wrapper.get('label')
    expect(label.attributes('for')).toBeUndefined()
    expect(combobox.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(combobox.attributes('aria-invalid')).toBe('true')
    expect(combobox.attributes('aria-required')).toBe('true')
    expect(combobox.attributes('aria-describedby')).toBe(
      wrapper.get('[role="alert"]').attributes('id'),
    )
  })

  it('points the label to the input of a searchable select', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Fruta' },
      slots: {
        /**
         * Renders a searchable select.
         * @returns {import('vue').VNode} Select.
         */
        default: () => h(Select, { modelValue: null, options: ['Manzana'], searchable: true }),
      },
    })
    expect(wrapper.get('label').attributes('for')).toBe(
      wrapper.get('input[role="combobox"]').attributes('id'),
    )
  })
})
