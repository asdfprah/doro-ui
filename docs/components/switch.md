# Switch

Animated on/off switch built on a native checkbox.

```sh
npx doro-ui add switch
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Switch } from '@/components/ui/Switch'

const notifications = ref(true)
</script>

<template>
  <Switch v-model="notifications">Notifications</Switch>
</template>
```

`v-model` binds a boolean.

## Label position

The text goes after the switch by default; `label-position="start"` puts it before.

<DemoBlock src="switch/Basic">

<<< @/demos/switch/Basic.vue

</DemoBlock>

## Colors and sizes

<DemoBlock src="switch/ColorsAndSizes">

<<< @/demos/switch/ColorsAndSizes.vue

</DemoBlock>

## Inside a form field

A surrounding [FormField](./form-field) gives the switch its id, so the field label names it, and
links its help text and error.

<DemoBlock src="switch/WithFormField">

<<< @/demos/switch/WithFormField.vue

</DemoBlock>

## Accessibility

- It is a native `<input type="checkbox" role="switch">`, so screen readers announce it as on or
  off, Space toggles it and it is sent with forms.
- The text is inside the same `<label>`, so clicking it toggles the switch.
- The thumb moves instantly when the user prefers reduced motion.
- Native attributes such as `name`, `id` or `aria-label` go to the `<input>`; `class` goes to the
  root element.

## API

### Props

<ApiTable name="SwitchProps" />

### Slots

<ApiTable name="SwitchSlots" />
