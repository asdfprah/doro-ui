# ButtonGroup

Joins buttons visually and shares a color, variant and size with the buttons that do not set
their own.

```sh
npx doro-ui add button-group
```

## Usage

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/Button'
import { ButtonGroup } from '@/components/ui/ButtonGroup'
</script>

<template>
  <ButtonGroup aria-label="Text alignment" variant="outline">
    <Button>Left</Button>
    <Button>Center</Button>
    <Button>Right</Button>
  </ButtonGroup>
</template>
```

## Shared appearance

`color`, `variant` and `size` apply to every button inside the group; a button that sets its
own value keeps it.

<DemoBlock src="button-group/Basic">

<<< @/demos/button-group/Basic.vue

</DemoBlock>

## Vertical

<DemoBlock src="button-group/Vertical">

<<< @/demos/button-group/Vertical.vue

</DemoBlock>

Each button keeps working on its own, so a group can also join a main action with a
[DropdownMenu](./dropdown-menu) trigger to make a split button.

## Accessibility

- The group renders with `role="group"`. Give it an `aria-label` that describes what the
  buttons do together.
- Buttons must be direct children of the group so their borders and corners join correctly.

## API

### Props

<ApiTable name="ButtonGroupProps" />

### Slots

<ApiTable name="ButtonGroupSlots" />
