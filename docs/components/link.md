# Link

Link with the theme colors, underlined by default, or with the look of a Button. It supports
Vue Router and opens external links safely.

```sh
npx doro-ui add link
```

## Usage

```vue
<script setup lang="ts">
import { Link } from '@/components/ui/Link'
</script>

<template>
  <Link href="/pricing">See pricing</Link>
  <Link :to="{ name: 'settings' }">Settings</Link>
</template>
```

## Colors and underline

The underline is always visible by default, so links are recognizable without relying on color.
`underline="hover"` or `"none"` remove it where the context already makes the link clear, such
as a navigation menu.

<DemoBlock src="link/Basic">

<<< @/demos/link/Basic.vue

</DemoBlock>

## External and disabled links

`external` opens the URL in a new tab with `rel="noopener noreferrer"`, shows an icon and adds a
text for screen readers that you can translate with `newTabLabel`. A disabled link has no URL.

<DemoBlock src="link/External">

<<< @/demos/link/External.vue

</DemoBlock>

## Button appearance

`appearance="button"` uses the Button styles, with its `variant` and `size`, for navigation that
looks like an action.

<DemoBlock src="link/Appearance">

<<< @/demos/link/Appearance.vue

</DemoBlock>

## Vue Router

With `to`, the Link renders the `RouterLink` registered in your app, so it works with Vue Router
without importing it. When the app has no router, a string `to` becomes a plain `href`.

## Accessibility

- It is a native `<a>` element, or the app's `RouterLink`.
- External links add a visually hidden text, `(opens in a new tab)` by default, and the icon is
  hidden from screen readers.
- Disabled links keep `role="link"`, set `aria-disabled="true"` and have no `href`, so they
  cannot be followed.

## API

### Props

<ApiTable name="LinkProps" />

### Slots

<ApiTable name="LinkSlots" />
