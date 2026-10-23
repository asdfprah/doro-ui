# DropdownMenu

Menu of actions opened from a button or as a context menu, with items, labels, groups and
separators, built on the [Popover](./popover).

```sh
npx doro-ui add dropdown-menu
```

## Usage

Bind the `props` of the `trigger` slot on your own button, and compose the menu with
`DropdownMenu.Item`, `DropdownMenu.Label`, `DropdownMenu.Group` and `DropdownMenu.Separator`.

```vue
<script setup lang="ts">
import { Button } from '@/components/ui/Button'
import { DropdownMenu } from '@/components/ui/DropdownMenu'
</script>

<template>
  <DropdownMenu aria-label="Account">
    <template #trigger="{ props }">
      <Button v-bind="props">Account</Button>
    </template>
    <DropdownMenu.Item @select="openProfile">Profile</DropdownMenu.Item>
    <DropdownMenu.Separator />
    <DropdownMenu.Item color="danger" @select="signOut">Sign out</DropdownMenu.Item>
  </DropdownMenu>
</template>
```

## Items, labels and groups

Choosing an item emits `select` and closes the menu; call `event.preventDefault()` in the
listener to keep it open, as the Pin item does. Disabled items are skipped by the keyboard and
ignore clicks. `color="danger"` marks destructive actions.

<DemoBlock src="dropdown-menu/Basic">

<<< @/demos/dropdown-menu/Basic.vue

</DemoBlock>

## Split button

Inside a [ButtonGroup](./button-group) the trigger joins the main button, because the menu adds
no wrapper element around it.

<DemoBlock src="dropdown-menu/SplitButton">

<<< @/demos/dropdown-menu/SplitButton.vue

</DemoBlock>

## Context menu

With `trigger="contextmenu"` the menu opens at the pointer on right click or long press, and
next to the element with the context menu key.

<DemoBlock src="dropdown-menu/ContextMenu">

<<< @/demos/dropdown-menu/ContextMenu.vue

</DemoBlock>

## Accessibility

It follows the WAI-ARIA [menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
pattern:

- The trigger gets `aria-haspopup="menu"` and `aria-expanded`. <kbd>Enter</kbd>,
  <kbd>Space</kbd> or <kbd>↓</kbd> open the menu on the first item, and <kbd>↑</kbd> on the
  last one.
- <kbd>↓</kbd> and <kbd>↑</kbd> move between items, wrapping around; <kbd>Home</kbd> and
  <kbd>End</kbd> go to the first and last item. Typing letters jumps to the next item that
  starts with them.
- <kbd>Escape</kbd> closes the menu and returns the focus to the trigger, and so does choosing
  an item.
- Groups use `role="group"` named by their `label`; separators use `role="separator"`.
- Name the menu with `aria-label`.

## API

### Props

<ApiTable name="DropdownMenuProps" />

### Events

<ApiTable name="DropdownMenuEmits" />

### Slots

<ApiTable name="DropdownMenuSlots" />

### DropdownMenu.Item props

<ApiTable name="DropdownMenuItemProps" />

### DropdownMenu.Item events

<ApiTable name="DropdownMenuItemEmits" />

### DropdownMenu.Group props

<ApiTable name="DropdownMenuGroupProps" />

### DropdownMenu.Label and DropdownMenu.Separator props

<ApiTable name="DropdownMenuPartProps" />

### DropdownMenu.Item, DropdownMenu.Label and DropdownMenu.Group slots

<ApiTable name="DropdownMenuPartSlots" />
