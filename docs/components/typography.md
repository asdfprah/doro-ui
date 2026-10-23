# Typography

`Title`, `Subtitle`, `Text` and `Label` with the theme sizes and colors.

```sh
npx doro-ui add typography
```

## Usage

```vue
<script setup lang="ts">
import { Subtitle, Text, Title } from '@/components/ui/Typography'
</script>

<template>
  <Title :level="1">Orders</Title>
  <Subtitle>Everything your customers bought this month.</Subtitle>
  <Text tone="muted" size="sm">Updated every hour</Text>
</template>
```

## Headings and text

The `level` of a `Title` sets the heading element, from `h1` to `h6`, and its default size. Set
`size` to change how it looks without changing the document structure.

<DemoBlock src="typography/Headings">

<<< @/demos/typography/Headings.vue

</DemoBlock>

## Label

`Label` is the text of a form label. Point it to a control with `for`, or wrap the control. Inside
a [FormField](./form-field) the label is rendered for you.

<DemoBlock src="typography/Label">

<<< @/demos/typography/Label.vue

</DemoBlock>

## Accessibility

- Choose the `level` by the place of the heading in the page, not by its size; use `size` for the
  visual change.
- The required indicator of `Label` is hidden from screen readers; mark the control itself as
  `required`.

## API

### Title props

<ApiTable name="TitleProps" />

### Subtitle props

<ApiTable name="SubtitleProps" />

### Text props

<ApiTable name="TextProps" />

### Label props

<ApiTable name="LabelProps" />

### Slots

<ApiTable name="TypographySlots" />
