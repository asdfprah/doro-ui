# CheckboxGroup

Groups checkboxes that share one array of selected values, a form name, a color and a size.

```sh
npx doro-ui add checkbox-group
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CheckboxGroup } from '@/components/ui/CheckboxGroup'

const channels = ref<string[]>([])
</script>

<template>
  <CheckboxGroup v-model="channels" aria-label="Channels">
    <CheckboxGroup.Item value="email">Email</CheckboxGroup.Item>
    <CheckboxGroup.Item value="sms">SMS</CheckboxGroup.Item>
  </CheckboxGroup>
</template>
```

`CheckboxGroup.Item` is the [Checkbox](./checkbox) component; inside a group it takes its
selection, name, color, size and disabled state from the group. `v-model` binds the array of
checked values, and its item type comes from the bound array.

## With a form field

Inside a [FormField](./form-field), the label names the whole group and the help text and error
describe it.

<DemoBlock src="checkbox-group/Basic">

<<< @/demos/checkbox-group/Basic.vue

</DemoBlock>

## Orientation, color and disabled

`orientation="horizontal"` lays the checkboxes out in a row. `color` and `size` apply to the
checkboxes that do not set their own, and `disabled` disables all of them.

<DemoBlock src="checkbox-group/Horizontal">

<<< @/demos/checkbox-group/Horizontal.vue

</DemoBlock>

## Accessibility

- The group renders a `role="group"` element. Inside a FormField it is named by the field label
  through `aria-labelledby`; otherwise give it an `aria-label`.
- The help text and error of the field are linked to the group and to each checkbox with
  `aria-describedby`, and the checkboxes get `aria-invalid` when there is an error.
- Each item is a native checkbox, so Tab moves between them and Space toggles them.

## API

### Props

<ApiTable name="CheckboxGroupProps" />

### Slots

<ApiTable name="CheckboxGroupSlots" />

### CheckboxGroup.Item props

`CheckboxGroup.Item` accepts the [Checkbox props](./checkbox#props); `value` is the value it adds
to the group selection.
