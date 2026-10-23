# Button

Native `<button>` with theme colors, four variants, sizes and a loading state.

```sh
npx doro-ui add button
```

## Usage

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/Button'
</script>

<template>
  <Button @click="save">Save</Button>
</template>
```

## Colors and variants

<DemoBlock src="button/Variants">

<<< @/demos/button/Variants.vue

</DemoBlock>

## Sizes

`icon` makes a square button; give it an `aria-label`.

<DemoBlock src="button/Sizes">

<<< @/demos/button/Sizes.vue

</DemoBlock>

## Loading and disabled

While `loading`, the button shows a spinner, ignores clicks and keeps the focus. Screen readers
hear `loadingLabel`.

<DemoBlock src="button/Loading">

<<< @/demos/button/Loading.vue

</DemoBlock>

## Icons and width

The `leading` and `trailing` slots place content around the text. Classes such as `w-full` win
over the defaults.

<DemoBlock src="button/Slots">

<<< @/demos/button/Slots.vue

</DemoBlock>

## Accessibility

- It is a native `<button>` with `type="button"` by default, so it never submits a form by
  accident.
- `loading` sets `aria-busy` and `aria-disabled` and keeps the button focusable instead of
  disabling it, so the focus is not lost while the action runs.

## API

### Props

<ApiTable name="ButtonProps" />

### Events

<ApiTable name="ButtonEmits" />

### Slots

<ApiTable name="ButtonSlots" />
