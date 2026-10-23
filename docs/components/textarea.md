# Textarea

Native multi-line text input with the look of the Input and an optional autosize between a
minimum and a maximum number of rows.

```sh
npx doro-ui add textarea
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Textarea } from '@/components/ui/Textarea'

const notes = ref('')
</script>

<template>
  <Textarea v-model.trim="notes" :rows="4" aria-label="Notes" />
</template>
```

## Basic

`v-model` holds the text and supports `.trim`. Native attributes such as `rows`, `maxlength` and
`placeholder` are passed to the `<textarea>`. Without `autosize` the user can resize it
vertically.

<DemoBlock src="textarea/Basic">

<<< @/demos/textarea/Basic.vue

</DemoBlock>

## Autosize

With `autosize` the textarea grows and shrinks with its content between `minRows` and `maxRows`;
past `maxRows` it scrolls.

<DemoBlock src="textarea/Autosize">

<<< @/demos/textarea/Autosize.vue

</DemoBlock>

## Accessibility

- It is a native `<textarea>`. Outside a [FormField](./form-field), name it with `aria-label` or
  a `<label>`.
- Inside a FormField it takes its id, `required` and disabled state from the field, gets
  `aria-describedby` with the help text and error, and `aria-invalid` while there is an error.

## API

### Props

<ApiTable name="TextareaProps" />

### Exposed

| Name       | Type                          | Description                      |
| ---------- | ----------------------------- | -------------------------------- |
| `focus`    | `() => void`                  | Moves the focus to the textarea. |
| `textarea` | `HTMLTextAreaElement \| null` | The native textarea element.     |
