# Checkbox

Native checkbox with theme colors and sizes, a boolean or array model and an indeterminate state.

```sh
npx doro-ui add checkbox
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from '@/components/ui/Checkbox'

const accepted = ref(false)
</script>

<template>
  <Checkbox v-model="accepted">I accept the terms</Checkbox>
</template>
```

## Boolean model

With a boolean `v-model`, the checkbox stores whether it is checked.

<DemoBlock src="checkbox/Basic">

<<< @/demos/checkbox/Basic.vue

</DemoBlock>

## Array model

When several checkboxes share one array, each adds or removes its `value`. The model takes its
type from the bound array. Use a [CheckboxGroup](./checkbox-group) to also share a name, color,
size and a label for the whole set.

<DemoBlock src="checkbox/ArrayModel">

<<< @/demos/checkbox/ArrayModel.vue

</DemoBlock>

## Indeterminate

`indeterminate` shows a dash, for example on a "select all" checkbox when only some items are
selected. It does not change the model.

<DemoBlock src="checkbox/Indeterminate">

<<< @/demos/checkbox/Indeterminate.vue

</DemoBlock>

## Colors and sizes

<DemoBlock src="checkbox/ColorsAndSizes">

<<< @/demos/checkbox/ColorsAndSizes.vue

</DemoBlock>

## Inside a form field

A surrounding [FormField](./form-field) gives the checkbox its id, help text, error and required
state.

<DemoBlock src="checkbox/WithFormField">

<<< @/demos/checkbox/WithFormField.vue

</DemoBlock>

## Accessibility

- It is a native `<input type="checkbox">` inside a `<label>`, so clicking the text toggles it
  and it works with the keyboard and in forms.
- `indeterminate` is set on the native input, which screen readers announce as mixed.
- Inside a FormField, it gets `aria-describedby` for the help text and error, and
  `aria-invalid` when there is an error.
- Native attributes such as `name`, `id` or `aria-label` go to the `<input>`; `class` goes to the
  root element.

## API

### Props

<ApiTable name="CheckboxProps" />

### Slots

<ApiTable name="CheckboxSlots" />
