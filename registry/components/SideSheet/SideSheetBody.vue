<script setup lang="ts">
/**
 * Main section of a side sheet; it scrolls on its own when the content is taller than the screen,
 * keeping the header and footer in view.
 */
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { sideSheetVariants } from './side-sheet.variants'
import type { SideSheetSectionProps, SideSheetSectionSlots } from './types'

const props = withDefaults(defineProps<SideSheetSectionProps>(), { class: undefined })

defineSlots<SideSheetSectionSlots>()

useDialogContext('SideSheet.Body', 'SideSheet')
const styles = sideSheetVariants()
</script>

<template>
  <div :class="cn(styles.body(), props.class)"><slot /></div>
</template>
