# Chip

Pill-shaped label or badge for statuses, categories and counts.

```sh
npx doro-ui add chip
```

## Usage

```vue
<script setup lang="ts">
import { Chip } from '@/components/ui/Chip'
</script>

<template>
  <Chip color="success">Paid</Chip>
</template>
```

## Colors and variants

<DemoBlock src="chip/Variants">

<<< @/demos/chip/Variants.vue

</DemoBlock>

## Content

The Chip has no behavior of its own. Icons, counts or a remove button go in its content, spaced
evenly next to the text.

<DemoBlock src="chip/Content">

<<< @/demos/chip/Content.vue

</DemoBlock>

## Accessibility

- It is a plain `<span>` without a role. When it contains a control, such as a remove button,
  give that control an accessible name that says what it acts on.
- Do not rely on the color alone to convey a status; keep the meaning in the text.

## API

### Props

<ApiTable name="ChipProps" />

### Slots

<ApiTable name="ChipSlots" />
