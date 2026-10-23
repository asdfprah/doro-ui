# Input

Native text input with prefix and suffix slots, a typed model and an optional mask.

```sh
npx doro-ui add input
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Input } from '@/components/ui/Input'

const name = ref('')
</script>

<template>
  <Input v-model.trim="name" placeholder="Your name" aria-label="Name" />
</template>
```

## Types and states

`v-model` holds text, or `number | null` with `type="number"` or the `.number` modifier; the type
comes from the value you bind. Inside a [FormField](./form-field) the input takes its id, help
texts, error and required and disabled states from the field.

<DemoBlock src="input/Basic">

<<< @/demos/input/Basic.vue

</DemoBlock>

## Prefix and suffix

The `prefix` and `suffix` slots take any content: icons, units or buttons. Clicking the empty part
of the field focuses the input, while controls inside the slots keep working.

<DemoBlock src="input/Affixes">

<<< @/demos/input/Affixes.vue

</DemoBlock>

## Masks

A `mask` from the [mask](../utilities/mask) utility formats the text as the user types and keeps
the caret in place. `v-model` receives the raw characters or the formatted text, as the mask
defines. With a mask, `type="number"` and `type="email"` render as text.

<DemoBlock src="input/Masks">

<<< @/demos/input/Masks.vue

</DemoBlock>

## Accessibility

- It is a native `<input>`. Outside a FormField, name it with `aria-label` or a `<label>`.
- Inside a FormField it gets `aria-describedby` with the help text and error, and `aria-invalid`
  while there is an error.
- The prefix and suffix are plain content; give icon buttons inside them an `aria-label`.

## API

### Props

<ApiTable name="InputProps" />

### Slots

<ApiTable name="InputSlots" />

### Exposed

| Name    | Type                       | Description                   |
| ------- | -------------------------- | ----------------------------- |
| `focus` | `() => void`               | Moves the focus to the input. |
| `input` | `HTMLInputElement \| null` | The native input element.     |
