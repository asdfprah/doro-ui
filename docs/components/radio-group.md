# RadioGroup

Group of native radios where exactly one option is selected.

```sh
npx doro-ui add radio-group
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { RadioGroup } from '@/components/ui/RadioGroup'

const plan = ref<'free' | 'pro'>('free')
</script>

<template>
  <RadioGroup v-model="plan" aria-label="Plan">
    <RadioGroup.Item value="free">Free</RadioGroup.Item>
    <RadioGroup.Item value="pro">Pro</RadioGroup.Item>
  </RadioGroup>
</template>
```

`v-model` is required and holds the `value` of the selected `RadioGroup.Item`; its type comes
from the bound value. `RadioGroup.Item` can only be used inside a RadioGroup.

## With a form field

Inside a [FormField](./form-field), the label names the group and `required` marks it as
required.

<DemoBlock src="radio-group/Basic">

<<< @/demos/radio-group/Basic.vue

</DemoBlock>

## Orientation, color and size

`color` and `size` on the group apply to the items that do not set their own.

<DemoBlock src="radio-group/Horizontal">

<<< @/demos/radio-group/Horizontal.vue

</DemoBlock>

## Object values

Values can be of any type. Strings and numbers are also sent with the form; other values only
live in the model.

<DemoBlock src="radio-group/ObjectValues">

<<< @/demos/radio-group/ObjectValues.vue

</DemoBlock>

## Accessibility

- The group renders a `role="radiogroup"` element. Inside a FormField it is named by the field
  label through `aria-labelledby` and gets `aria-describedby`, `aria-invalid` and
  `aria-required` from the field; otherwise give it an `aria-label`.
- Every item is a native radio sharing one form name (generated when `name` is omitted), so the
  browser handles Tab into the group and the arrow keys between options.
- Native attributes of an item such as `id` or `aria-describedby` go to its `<input>`; `class`
  goes to its root element.

## API

### Props

<ApiTable name="RadioGroupProps" />

### Slots

<ApiTable name="RadioGroupSlots" />

### RadioGroup.Item props

<ApiTable name="RadioGroupItemProps" />

### RadioGroup.Item slots

<ApiTable name="RadioGroupItemSlots" />
