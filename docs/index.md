# Getting started

doro-ui is a personal collection of Vue 3 components that are **copied into each project**. A small
CLI adds the source of each component, with its dependencies and imports already adapted, to the
chosen folders. From there they can be used as they are or changed freely.

## Requirements

- Vue 3.5 or newer
- Tailwind CSS 4
- Node 22.18 or newer to run the CLI
- TypeScript is recommended; components are written in TypeScript with `<script setup>`

## Install

```sh
npm install -D @asdfprah/doro-ui
npx doro-ui init
```

`init` asks where components, composables and utilities go, the import alias of your source
folder (`@` for `src` by default) and how dark mode is enabled. It writes the answers to
`doro.json`, copies the theme and installs the base packages. Pass `-y` to accept the defaults.

Import the theme right after Tailwind in your main CSS file:

```css
@import 'tailwindcss';
@import './assets/doro-theme.css';
```

## Add components

```sh
npx doro-ui add button select modal
```

Each item brings the items it depends on and installs its packages. Without names, `add` lets
you pick from a list.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'

const fruit = ref<string | null>(null)
</script>

<template>
  <Select v-model="fruit" :options="['Apple', 'Banana']" placeholder="Choose a fruit" />
  <Button :disabled="!fruit">Continue</Button>
</template>
```

The examples in these docs import from the default folders: `@/components/ui`, `@/composables`
and `@/lib`. If you chose others in `init`, the copied files already use yours.

## Strict templates

Components use `data-*` attributes for their state. If your project type-checks templates with
`strictTemplates`, allow them in `tsconfig.json`:

```json
{ "vueCompilerOptions": { "strictTemplates": true, "dataAttributes": ["data-*"] } }
```

## Keeping up to date

Copied files are yours: the CLI never overwrites them unless you pass `--overwrite`. To see what
changed upstream, update the package and compare:

```sh
npm install -D @asdfprah/doro-ui@latest
npx doro-ui diff
```

`diff` shows how your copies differ from the new version, so you can bring in the changes you
want by hand or replace a file with `add <item> --overwrite`.
