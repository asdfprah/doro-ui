<script setup lang="ts">
/**
 * Main section of a bottom sheet; it scrolls on its own when the content is taller than the screen,
 * keeping the header and footer in view.
 */
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { bottomSheetVariants } from './bottom-sheet.variants'
import type { BottomSheetSectionProps, BottomSheetSectionSlots } from './types'

const props = withDefaults(defineProps<BottomSheetSectionProps>(), { class: undefined })

defineSlots<BottomSheetSectionSlots>()

useDialogContext('BottomSheet.Body', 'BottomSheet')
const styles = bottomSheetVariants()
</script>

<template>
  <div :class="cn(styles.body(), props.class)"><slot /></div>
</template>
