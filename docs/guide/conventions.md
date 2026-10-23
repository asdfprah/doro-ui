# Conventions

All components follow the same rules, so once you know one you know how the others behave.

## Props and native attributes

Props cover what the component does; everything else is a native attribute. Attributes such as
`id`, `name`, `aria-label` or `autocomplete` go to the native element that makes sense: the
`<input>` of an Input, the `<button>` of a Button, the `<dialog>` of a Modal. They are typed as
the attributes of that element, so editors complete them and `strictTemplates` checks them.

## Classes

`class` is merged with the default classes using [`cn`](../utilities/cn): when two Tailwind
utilities conflict, yours win.

```vue
<Button class="rounded-full px-8">Rounded</Button>
```

## Colors, variants and sizes

Components with a color take `color`: `primary`, `secondary`, `accent`, `danger`, `success` or
`neutral`. Where it applies, `variant` changes the style (`solid`, `outline`, `soft`, `ghost`)
and `size` the dimensions (`sm`, `md`, `lg`).

## Models

Values are bound with `v-model`; overlays use `v-model:open`. The model takes the type of what
you bind: a RadioGroup bound to a `Ref<'free' | 'pro'>` updates it with `'free' | 'pro'`, and a
Checkbox bound to an array adds and removes its `value` in it.

## Compound components

Components made of parts expose them with dot notation from a single import:

```vue
<script setup lang="ts">
import { Modal } from '@/components/ui/Modal'
</script>

<template>
  <Modal v-model:open="open">
    <Modal.Header>Edit profile</Modal.Header>
    <Modal.Body>…</Modal.Body>
    <Modal.Footer>…</Modal.Footer>
  </Modal>
</template>
```

| Component     | Parts                                                      |
| ------------- | ---------------------------------------------------------- |
| Modal         | `Header`, `Body`, `Footer`                                 |
| SideSheet     | `Header`, `Body`, `Footer`                                 |
| BottomSheet   | `Header`, `Body`, `Footer`                                 |
| DropdownMenu  | `Item`, `Label`, `Group`, `Separator`                      |
| Table         | `Caption`, `Head`, `Body`, `Foot`, `Row`, `Header`, `Data` |
| RadioGroup    | `Item`                                                     |
| CheckboxGroup | `Item` (the same component as Checkbox)                    |

Dot notation needs the component imported in `<script setup>`. If you register components
globally with `app.component` or write templates in HTML, import the parts from their files,
such as `Modal/ModalHeader.vue`, and register them by name.

## Form fields

Inside a [FormField](../components/form-field), controls get their label, description and error
connected: the label points to the control (or names a group with `aria-labelledby`), and the
description and error are linked with `aria-describedby` and `aria-invalid`. Outside one, give the
control an `aria-label` or your own `<label>`.

## Tests

Each component has tests next to it. Copy them with `npx doro-ui add <item> --with-tests` and
keep them passing as you change the component.
