# mask

Pattern and number masks that format the text of an input as the user types, plus the
`useMask` composable that applies them to a native input. [Input](../components/input) accepts
a mask through its `mask` prop.

```sh
npx doro-ui add mask
```

The item copies `lib/mask.ts` and `composables/useMask.ts`.

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Input } from '@/components/ui/Input'
import { numberMask, patternMask } from '@/lib/mask'

const date = patternMask('##/##/####')
const amount = numberMask({ prefix: '$', decimals: 2 })

const birthday = ref('') // '24121990'
const price = ref('') // '1234.5'
</script>

<template>
  <Input v-model="birthday" :mask="date" />
  <Input v-model="price" :mask="amount" />
</template>
```

By default `v-model` receives the **raw** characters, without separators. With
`output: 'formatted'` it receives the text as shown.

While typing, the mask keeps the caret after the same characters, deletes the character next to
a separator instead of the separator itself, rejects characters that do not fit their position
and waits for input methods to finish composing. Pasted text is cleaned and formatted.

## Patterns

In a pattern, `#` accepts a digit, `A` a letter and `*` either; any other character is shown as
is, and `\` makes the next character literal. Give several patterns to use the shortest one
that fits, e.g. for phone numbers of different lengths. Custom tokens can restrict and
transform a position, and `reverse` fills the pattern from the end, for values whose last
characters have a fixed meaning, such as the verifier of a Chilean RUT.

<DemoBlock src="mask/Patterns">

<<< @/demos/mask/Patterns.vue

</DemoBlock>

## Numbers

`numberMask` groups thousands and limits decimals as the user types. Its raw value uses `.` for
decimals and `-` for negatives, e.g. `-1234.5`, ready for `Number()`.

<DemoBlock src="mask/Numbers">

<<< @/demos/mask/Numbers.vue

</DemoBlock>

## API

### patternMask(patterns, options?)

Creates a mask from a pattern or an array of patterns.

| Option    | Type                        | Description                                                           |
| --------- | --------------------------- | --------------------------------------------------------------------- |
| `tokens`  | `Record<string, MaskToken>` | Extra or replaced tokens, keyed by the character used in the pattern. |
| `reverse` | `boolean`                   | Fills the pattern from the end.                                       |
| `output`  | `'raw' \| 'formatted'`      | What `v-model` receives; `raw` by default.                            |

A `MaskToken` is `{ pattern: RegExp, transform?: (char: string) => string }`: `pattern` is
tested against a single character and `transform` can change it, e.g. to upper case.

### numberMask(options?)

| Option      | Type                   | Description                                 |
| ----------- | ---------------------- | ------------------------------------------- |
| `thousands` | `string`               | Thousands separator; `.` by default.        |
| `decimal`   | `string`               | Decimal separator; `,` by default.          |
| `decimals`  | `number`               | Maximum number of decimals; `0` by default. |
| `prefix`    | `string`               | Text before the number, e.g. `$`.           |
| `suffix`    | `string`               | Text after the number, e.g. `' kg'`.        |
| `negative`  | `boolean`              | Whether a leading minus sign is allowed.    |
| `output`    | `'raw' \| 'formatted'` | What `v-model` receives; `raw` by default.  |

### Mask

Both functions return a `Mask`, which you can also write yourself:

| Property  | Type                              | Description                                                                                    |
| --------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `output`  | `'raw' \| 'formatted'`            | Whether `v-model` receives the raw characters or the formatted text.                           |
| `extract` | `(text: string) => string`        | Keeps the characters the mask accepts, dropping separators and anything else.                  |
| `format`  | `(raw: string) => string \| null` | Formats raw characters, or returns `null` when a character does not fit or there are too many. |

### useMask(input, mask)

Applies a mask to a native `<input>` element; Input uses it internally. It takes the input ref
and the mask (a ref or a getter) and returns helpers to connect to the input:

| Helper               | Description                                                                             |
| -------------------- | --------------------------------------------------------------------------------------- |
| `render(value)`      | Formats a model value for display.                                                      |
| `sync(value)`        | Writes a model value into the input.                                                    |
| `handleInput(event)` | Formats the input after an edit; returns `{ raw, formatted }`, or `null` when rejected. |
| `onCompositionStart` | Pauses formatting while an input method composes characters.                            |
| `onCompositionEnd`   | Formats the composed text; returns like `handleInput`.                                  |
