# Select

`Select` and `MultiSelect` comboboxes with keyboard support, local or remote search, chips and
form field support.

```sh
npx doro-ui add select
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { MultiSelect, Select } from '@/components/ui/Select'

const fruit = ref<string | null>(null)
const tags = ref<string[]>([])
</script>

<template>
  <Select v-model="fruit" :options="['Apple', 'Banana']" placeholder="Choose a fruit" />
  <MultiSelect v-model="tags" :options="['vue', 'css']" placeholder="Add tags" />
</template>
```

`Select` binds one value, or `null` when nothing is selected; `MultiSelect` binds an array.

## Basic

Options can be plain values such as strings or numbers. `clearable` adds a button that clears
the selection.

<DemoBlock src="select/Basic">

<<< @/demos/select/Basic.vue

</DemoBlock>

## Object options

For objects, the label is read from `label` and the value from `value` unless `option-label` and
`option-value` name other properties or pass functions. `option-disabled` works the same way.
The model holds the option value; `return-object` stores the whole option instead, matched by
its value.

<DemoBlock src="select/Objects">

<<< @/demos/select/Objects.vue

</DemoBlock>

## Remote search

`searchable` adds a text input. Without `remote` it filters the options locally, ignoring case
and accents (`filter` replaces that rule). With `remote`, the component emits `search` when the
list opens and after the user stops typing for `search-delay` milliseconds, and the parent loads
the options. `loading` shows a spinner in the list.

<DemoBlock src="select/Remote">

<<< @/demos/select/Remote.vue

</DemoBlock>

## MultiSelect

Selected options are shown as chips. Choosing an option toggles it and keeps the list open, and
Backspace removes the last chip when the search text is empty. With `name`, each value is
submitted with its own hidden input.

<DemoBlock src="select/Multi">

<<< @/demos/select/Multi.vue

</DemoBlock>

## Custom content

The `option` slot renders each option and the `value` slot the selection in the field
(`chip` in MultiSelect). `prefix` and `suffix` hold any content, such as icons or buttons;
clicking their buttons does not open the list.

<DemoBlock src="select/Slots">

<<< @/demos/select/Slots.vue

</DemoBlock>

## Accessibility

- It follows the WAI-ARIA combobox pattern: the field has `role="combobox"`, `aria-expanded`
  and `aria-controls`, and the list has `role="listbox"` with `role="option"` items marked with
  `aria-selected`. The MultiSelect list also sets `aria-multiselectable`.
- The focus stays in the field while the active option is announced through
  `aria-activedescendant`. The arrow keys move between options skipping disabled ones, Home and
  End jump to the ends, Enter (and Space when not searchable) chooses, Tab closes the list and
  typing jumps to matching options.
- Inside a [FormField](./form-field), the field label names the combobox and the help text,
  error and required state are linked with `aria-describedby`, `aria-invalid` and
  `aria-required`.
- The clear button and each chip's remove button have labels for screen readers (`clearLabel`
  and `removeLabel`).

## API

### Select props

<ApiTable name="SelectSharedProps" />

### MultiSelect props

MultiSelect accepts the Select props plus:

<ApiTable name="MultiSelectProps" hide-description />

### Events

<ApiTable name="SelectEmits" />

### Select slots

<ApiTable name="SelectSlots" />

### MultiSelect slots

<ApiTable name="MultiSelectSlots" />
