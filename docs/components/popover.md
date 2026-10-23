# Popover

Floating panel with any content, opened next to a trigger or at the pointer as a context menu,
without wrapping the trigger in extra elements.

```sh
npx doro-ui add popover
```

## Usage

The `trigger` slot gives `props` to bind on your own element; they hold its reference, its
ARIA state and the listeners. The default slot is the panel content.

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/Button'
import { Popover } from '@/components/ui/Popover'
</script>

<template>
  <Popover aria-label="Filters">
    <template #trigger="{ props }">
      <Button v-bind="props">Filters</Button>
    </template>
    <template #default="{ close }">
      <Button @click="close">Apply</Button>
    </template>
  </Popover>
</template>
```

Use `v-model:open` to open or close it from code.

## Click trigger

The panel opens below the trigger and moves the focus inside. `close` from either slot closes
it and returns the focus to the trigger.

<DemoBlock src="popover/Basic">

<<< @/demos/popover/Basic.vue

</DemoBlock>

## Context menu

With `trigger="contextmenu"` it opens at the pointer on right click or long press, replacing the
browser menu, and next to the element with the context menu key or <kbd>Shift</kbd> +
<kbd>F10</kbd>. Make the element focusable so keyboard users can reach it.

<DemoBlock src="popover/ContextMenu">

<<< @/demos/popover/ContextMenu.vue

</DemoBlock>

## Placement and width

`placement` is the preferred side; the panel flips to the opposite side and shifts along it to
stay on screen, and follows the trigger while the page scrolls. `matchTriggerWidth` gives it the
width of the trigger. `initialFocus` set to `false` leaves the focus on the trigger.

<DemoBlock src="popover/Placement">

<<< @/demos/popover/Placement.vue

</DemoBlock>

## Accessibility

- In click mode the trigger gets `aria-haspopup` (the panel `role`, `dialog` by default),
  `aria-expanded` and `aria-controls` while the panel is rendered.
- The panel is rendered in the top layer when the browser supports the Popover API, so it is
  never clipped by containers with `overflow: hidden`.
- <kbd>Escape</kbd> closes it and returns the focus to the trigger. Clicking or focusing
  outside closes it.
- <kbd>Tab</kbd> keeps the page order: tabbing past the last element of the panel closes it and
  continues after the trigger, and <kbd>Shift</kbd> + <kbd>Tab</kbd> from the first one returns
  to the trigger.
- Give the panel a name with `aria-label` or `aria-labelledby`.

## API

### Props

<ApiTable name="PopoverProps" />

### Events

<ApiTable name="PopoverEmits" />

### Slots

<ApiTable name="PopoverSlots" />

### Trigger props

<ApiTable name="PopoverTriggerProps" />
