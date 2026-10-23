# BottomSheet

Panel that slides up from the bottom edge, can be dismissed by dragging, and works as a modal or
non-modal sheet, with Header, Body and Footer sections.

```sh
npx doro-ui add bottom-sheet
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'

const open = ref(false)
</script>

<template>
  <Button @click="open = true">Open</Button>
  <BottomSheet v-model:open="open">
    <BottomSheet.Header>Title</BottomSheet.Header>
    <BottomSheet.Body>Content</BottomSheet.Body>
    <BottomSheet.Footer>
      <Button @click="open = false">Done</Button>
    </BottomSheet.Footer>
  </BottomSheet>
</template>
```

`v-model:open` shows and hides the sheet. It takes the full width, and its height follows the
content up to 90% of the screen, with room for the iOS home indicator. The body scrolls when the
content is longer.

## Dragging to dismiss

The sheet can be dragged down by its handle or its header. Releasing it past a quarter of its
height (160px at most) or with a quick flick closes it; otherwise it slides back. Buttons, links
and fields inside the header do not start a drag. `close` reports `drag` as the reason, besides
`escape`, `backdrop` and `button`.

<DemoBlock src="bottom-sheet/Basic">

<<< @/demos/bottom-sheet/Basic.vue

</DemoBlock>

## Non-modal

With `:modal="false"` there is no backdrop and the page stays usable, for example for notices.
`:draggable="false"` hides the handle and turns dragging off.

<DemoBlock src="bottom-sheet/NonModal">

<<< @/demos/bottom-sheet/NonModal.vue

</DemoBlock>

## Accessibility

- As a modal it opens with `showModal()`, so the browser makes the rest of the page inert, keeps
  the focus inside and returns it to the element that opened it. A non-modal sheet opens with
  `show()` and leaves the page interactive.
- Dragging is a shortcut, never the only way to close it: Escape and the header close button
  work too. The drag handle is hidden from screen readers.
- The content of `BottomSheet.Header` names the dialog through `aria-labelledby`. Without a
  header, give the sheet an `aria-label`.
- The animations are skipped when the user prefers reduced motion.

## API

### Props

<ApiTable name="BottomSheetProps" />

### Events

<ApiTable name="BottomSheetEmits" />

### Slots

<ApiTable name="BottomSheetSlots" />

### BottomSheet.Header props

<ApiTable name="BottomSheetHeaderProps" hide-description />

### BottomSheet.Body and BottomSheet.Footer props

<ApiTable name="BottomSheetSectionProps" hide-description />

### Section slots

<ApiTable name="BottomSheetSectionSlots" />
