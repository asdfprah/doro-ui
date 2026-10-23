# cn

Joins class values and resolves conflicting Tailwind utilities, keeping the last one. Every
component uses it to merge its default classes with the `class` you pass, so yours win.

```sh
npx doro-ui add cn
```

`doro-ui init` adds it already. It depends on [`clsx`](https://github.com/lukeed/clsx) and
[`tailwind-merge`](https://github.com/dcastil/tailwind-merge).

## Usage

```ts
import { cn } from '@/lib/cn'

cn('px-4 py-2', 'px-6') // 'py-2 px-6'
cn('text-sm', isActive && 'font-semibold', { 'opacity-50': disabled })
cn(['rounded-md', 'border'], undefined, null, false) // 'rounded-md border'
```

Use it in your own components the same way:

```vue
<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/cn'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
</script>

<template>
  <div :class="cn('rounded-md bg-muted p-4', props.class)"><slot /></div>
</template>
```

## API

| Function        | Returns  | Description                                                                                     |
| --------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `cn(...inputs)` | `string` | Takes strings, arrays and objects of conditional classes, as `clsx` does, and merges conflicts. |
