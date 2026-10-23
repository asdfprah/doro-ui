# FormField

Label, help text and error message for a form control, connected for assistive technologies.

```sh
npx doro-ui add form-field
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { FormField } from '@/components/ui/FormField'
import { Input } from '@/components/ui/Input'

const email = ref('')
</script>

<template>
  <FormField label="Email" description="We never share it." required>
    <Input v-model="email" type="email" />
  </FormField>
</template>
```

FormField works with every doro-ui control: [Input](./input), [Textarea](./textarea),
[Checkbox](./checkbox), [CheckboxGroup](./checkbox-group), [RadioGroup](./radio-group),
[Switch](./switch) and [Select](./select). Parts without text are not rendered.

## Help text, errors and states

FormField does not validate: the `error` comes from your application. While there is an error the
control is marked as invalid. `required` and `disabled` are passed to the control.

<DemoBlock src="form-field/Basic">

<<< @/demos/form-field/Basic.vue

</DemoBlock>

## With the validator

The optional [validator](../utilities/validator) checks a value against rules such as
`'required|email'`; turn the failed rule into your own message.

<DemoBlock src="form-field/Validator">

<<< @/demos/form-field/Validator.vue

</DemoBlock>

## Accessibility

- The label points to the control with `for`. For groups of controls, such as a RadioGroup, the
  group is named with `aria-labelledby` instead.
- The help text and the error are linked to the control with `aria-describedby`.
- An error sets `aria-invalid` on the control and is announced with `role="alert"`.
- The required indicator is hidden from screen readers; the control itself gets `required`.

## API

### Props

<ApiTable name="FormFieldProps" />

### Slots

<ApiTable name="FormFieldSlots" />
