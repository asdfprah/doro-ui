# Spinner

Spinning indicator for work in progress, announced to screen readers.

```sh
npx doro-ui add spinner
```

## Usage

```vue
<script setup lang="ts">
import { Spinner } from '@/components/ui/Spinner'
</script>

<template>
  <Spinner label="Loading orders" />
</template>
```

## Sizes and color

The spinner inherits the current text color, so a `text-*` class on it or on its parent sets
its color.

<DemoBlock src="spinner/Basic">

<<< @/demos/spinner/Basic.vue

</DemoBlock>

The [Button](./button) shows a spinner on its own while `loading`.

## Accessibility

- It renders with `role="status"`, so screen readers announce its `label`, `Loading` by default.
- The icon is hidden from screen readers; only the label is read.

## API

### Props

<ApiTable name="SpinnerProps" />
