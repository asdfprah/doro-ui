# Modal

Accessible modal dialog on the native `<dialog>` element, with Header, Body and Footer sections.

```sh
npx doro-ui add modal
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

const open = ref(false)
</script>

<template>
  <Button @click="open = true">Open</Button>
  <Modal v-model:open="open">
    <Modal.Header>Title</Modal.Header>
    <Modal.Body>Content</Modal.Body>
    <Modal.Footer>
      <Button @click="open = false">Done</Button>
    </Modal.Footer>
  </Modal>
</template>
```

`v-model:open` shows and hides the modal. Its content is mounted when it opens and unmounted once
the closing animation ends.

## Sections

`Modal.Header` names the modal and shows a close button; `Modal.Body` scrolls when the content
is long; `Modal.Footer` holds the actions. Native attributes such as `aria-describedby` go to the
`<dialog>`.

<DemoBlock src="modal/Basic">

<<< @/demos/modal/Basic.vue

</DemoBlock>

## Sizes

`size` sets the maximum width. On small screens the modal always leaves a small margin.

<DemoBlock src="modal/Sizes">

<<< @/demos/modal/Sizes.vue

</DemoBlock>

## Closing

The modal closes with Escape, a click on the backdrop and the header button;
`close-on-escape`, `close-on-backdrop` and `:closable="false"` on the header turn each off. The
`close` event tells how the user closed it (`escape`, `backdrop` or `button`) and `closed` fires
once it is unmounted, however it was closed. For alerts and confirmations, see
[Confirm](./confirm).

<DemoBlock src="modal/Closing">

<<< @/demos/modal/Closing.vue

</DemoBlock>

## Accessibility

- It opens with `showModal()`, so the browser puts it above the page, makes the rest of the page
  inert, keeps the focus inside and returns it to the element that opened it when it closes.
- The content of `Modal.Header` names the dialog through `aria-labelledby`. Without a header,
  give the modal an `aria-label`.
- The close button has a label for screen readers (`closeLabel`, `Close` by default).
- The page scroll is locked while it is open, and the animations are skipped when the user
  prefers reduced motion.

## API

### Props

<ApiTable name="ModalProps" />

### Events

<ApiTable name="ModalEmits" />

### Slots

<ApiTable name="ModalSlots" />

### Modal.Header props

<ApiTable name="ModalHeaderProps" hide-description />

### Modal.Body and Modal.Footer props

<ApiTable name="ModalSectionProps" hide-description />

### Section slots

<ApiTable name="ModalSectionSlots" />
