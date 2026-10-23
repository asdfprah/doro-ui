# SideSheet

Panel that slides from the start or end edge, modal or non-modal, with Header, Body and Footer
sections.

```sh
npx doro-ui add side-sheet
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { SideSheet } from '@/components/ui/SideSheet'

const open = ref(false)
</script>

<template>
  <Button @click="open = true">Open</Button>
  <SideSheet v-model:open="open" side="end">
    <SideSheet.Header>Title</SideSheet.Header>
    <SideSheet.Body>Content</SideSheet.Body>
    <SideSheet.Footer>
      <Button @click="open = false">Done</Button>
    </SideSheet.Footer>
  </SideSheet>
</template>
```

`v-model:open` shows and hides the sheet. Its content is mounted when it opens and unmounted once
the closing animation ends.

## Sections

`SideSheet.Header` names the sheet and shows a close button, `SideSheet.Body` scrolls and
`SideSheet.Footer` holds the actions.

<DemoBlock src="side-sheet/Basic">

<<< @/demos/side-sheet/Basic.vue

</DemoBlock>

## Side and width

`side` is `start` (left, or right in right-to-left languages) or `end`. `width` takes a preset
or any CSS length, such as `420px`, `40vw` or `calc(100% - 4rem)`.

<DemoBlock src="side-sheet/Widths">

<<< @/demos/side-sheet/Widths.vue

</DemoBlock>

## Non-modal

With `:modal="false"` the sheet has no backdrop, the page stays usable and its scroll is not
locked. Escape closes it only while the focus is inside.

<DemoBlock src="side-sheet/NonModal">

<<< @/demos/side-sheet/NonModal.vue

</DemoBlock>

## Closing

Like the [Modal](./modal), the sheet closes with Escape, backdrop clicks and the header button,
each of which can be turned off with `close-on-escape`, `close-on-backdrop` and
`:closable="false"`. The `close` event tells how the user closed it (`escape`, `backdrop` or
`button`) and `closed` fires once it is unmounted.

## Accessibility

- As a modal it opens with `showModal()`, so the browser makes the rest of the page inert, keeps
  the focus inside and returns it to the element that opened it. A non-modal sheet opens with
  `show()` and leaves the page interactive.
- The content of `SideSheet.Header` names the dialog through `aria-labelledby`. Without a header,
  give the sheet an `aria-label`.
- The close button has a label for screen readers (`closeLabel`, `Close` by default).
- The animations are skipped when the user prefers reduced motion.

## API

### Props

<ApiTable name="SideSheetProps" />

### Events

<ApiTable name="SideSheetEmits" />

### Slots

<ApiTable name="SideSheetSlots" />

### SideSheet.Header props

<ApiTable name="SideSheetHeaderProps" hide-description />

### SideSheet.Body and SideSheet.Footer props

<ApiTable name="SideSheetSectionProps" hide-description />

### Section slots

<ApiTable name="SideSheetSectionSlots" />
