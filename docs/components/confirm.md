# Confirm

Global `alert`, `confirm` and `prompt` functions that return promises, shown one at a time by a
`ConfirmHost` mounted once in the app.

```sh
npx doro-ui add confirm
```

## Usage

Mount the host once, usually in `App.vue`. Its props set the default button texts, so they can
be translated in one place:

```vue
<script setup lang="ts">
import { ConfirmHost } from '@/components/ui/Confirm'
</script>

<template>
  <RouterView />
  <ConfirmHost confirm-label="Confirm" cancel-label="Cancel" ok-label="OK" />
</template>
```

Then call the functions from anywhere, also outside components:

```ts
import { confirm, isDialogCancelled } from '@/components/ui/Confirm'

try {
  await confirm({ title: 'Delete project?', color: 'danger', confirmLabel: 'Delete' })
  await deleteProject()
} catch (error) {
  if (!isDialogCancelled(error)) throw error
}
```

`confirm` and `prompt` **reject** when the user cancels, with Escape, the Cancel button or a
click on the backdrop. The rejection is a `DialogCancelledError` whose `reason` is `cancel`,
`escape` or `backdrop`; use `isDialogCancelled` to tell it apart from other errors. `alert`
always resolves. Each function also accepts just the message as a string: `confirm('Discard
the draft?')`.

Calls made while a dialog is open wait in a queue and are shown in order, each with its own
answer.

## Alert and confirm

The examples on this page share the `ConfirmHost` mounted in this first one.

<DemoBlock src="confirm/Basic">

<<< @/demos/confirm/Basic.vue

</DemoBlock>

## Prompt

`prompt` resolves with the text entered. `validate` returns an error message to keep the
dialog open, or nothing when the value is valid.

<DemoBlock src="confirm/Prompt">

<<< @/demos/confirm/Prompt.vue

</DemoBlock>

## Custom content

`content` renders anything below the message. Bind it to state the caller reads after the
promise settles.

<DemoBlock src="confirm/CustomContent">

<<< @/demos/confirm/CustomContent.vue

</DemoBlock>

## Accessibility

- Dialogs are modal `<dialog>` elements with the `alertdialog` role, named by their title (or
  by the message when there is no title) and described by their message.
- The main button gets the initial focus. When `color` is `danger`, a confirm focuses Cancel
  first, so pressing Enter does not run a destructive action by accident. A prompt focuses its
  text field, and Enter submits it.
- If the host unmounts, the pending confirms and prompts are cancelled.

## API

### Functions

| Function               | Returns           | Description                                                                |
| ---------------------- | ----------------- | -------------------------------------------------------------------------- |
| `alert(options)`       | `Promise<void>`   | Shows a message with one button; resolves however it is closed.            |
| `confirm(options)`     | `Promise<void>`   | Resolves when confirmed; rejects with a `DialogCancelledError` otherwise.  |
| `prompt(options)`      | `Promise<string>` | Resolves with the text once `validate` accepts it; rejects when cancelled. |
| `isDialogCancelled(e)` | `boolean`         | Whether a caught error comes from a dismissed confirm or prompt.           |

Calling any of them without a mounted `ConfirmHost` rejects with an error that says so.

### Alert options

<ApiTable name="DialogOptions" />

### Confirm options

Everything in the alert options, plus:

<ApiTable name="ConfirmOptions" />

### Prompt options

Everything in the confirm options, plus:

<ApiTable name="PromptOptions" />

### ConfirmHost props

<ApiTable name="ConfirmHostProps" />
