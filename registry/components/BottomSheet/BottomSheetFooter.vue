<script setup lang="ts">
/**
 * Bottom section of a bottom sheet for its actions, aligned to the end and wrapping on small screens.
 */
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { bottomSheetVariants } from './bottom-sheet.variants'
import type { BottomSheetSectionProps, BottomSheetSectionSlots } from './types'

const props = withDefaults(defineProps<BottomSheetSectionProps>(), { class: undefined })

defineSlots<BottomSheetSectionSlots>()

useDialogContext('BottomSheet.Footer', 'BottomSheet')
const styles = bottomSheetVariants()
</script>

<template>
  <footer :class="cn(styles.footer(), props.class)"><slot /></footer>
</template>
