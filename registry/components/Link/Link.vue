<script setup lang="ts">
/**
 * Link styled with the theme colors, underlined by default, or with the look of a Button. With
 * `to` it renders the app's Vue Router `RouterLink` when there is one, without depending on Vue
 * Router. External links open in a new tab with `noopener`, an icon and a text for screen
 * readers; disabled links have no URL and are marked with `aria-disabled`.
 */
import { computed, getCurrentInstance, type Component } from 'vue'
import { buttonVariants } from '@doro/components/Button/button.variants'
import { cn } from '@doro/lib/cn'
import { linkVariants } from './link.variants'
import type { LinkProps, LinkSlots } from './types'

const props = withDefaults(defineProps<LinkProps>(), {
  href: undefined,
  to: undefined,
  color: 'primary',
  underline: 'always',
  appearance: 'link',
  variant: 'solid',
  size: 'md',
  newTabLabel: '(opens in a new tab)',
  class: undefined,
})

defineSlots<LinkSlots>()

const registered = getCurrentInstance()?.appContext.components
const routerLink = registered?.RouterLink as Component | undefined

const styles = computed(() => linkVariants({ color: props.color, underline: props.underline }))

const classes = computed(() =>
  cn(
    props.appearance === 'button'
      ? buttonVariants({ color: props.color, variant: props.variant, size: props.size })
      : styles.value.root(),
    props.class,
  ),
)

const useRouter = computed(
  () => props.to !== undefined && !props.disabled && routerLink !== undefined,
)

const href = computed(() => {
  if (props.disabled) return undefined
  if (props.href !== undefined) return props.href
  return typeof props.to === 'string' ? props.to : undefined
})

const externalAttrs = computed(() =>
  props.external && !props.disabled ? { target: '_blank', rel: 'noopener noreferrer' } : {},
)
</script>

<template>
  <component :is="routerLink" v-if="useRouter" :to="to" v-bind="externalAttrs" :class="classes">
    <slot />
  </component>
  <a
    v-else
    :href="href"
    :role="disabled ? 'link' : undefined"
    :aria-disabled="disabled || undefined"
    v-bind="externalAttrs"
    :class="classes"
  >
    <slot />
    <template v-if="external && !disabled">
      <svg :class="styles.icon()" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M9 3h4v4M13 3 7.5 8.5M11 9.5V12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2.5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="sr-only">{{ newTabLabel }}</span>
    </template>
  </a>
</template>
