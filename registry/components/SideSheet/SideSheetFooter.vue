<script setup lang="ts">
/**
 * Bottom section of a side sheet for its actions, aligned to the end and wrapping on small screens.
 */
import { cn } from '@doro/lib/cn'
import { useDialogContext } from '@doro/composables/useDialog'
import { sideSheetVariants } from './side-sheet.variants'
import type { SideSheetSectionProps, SideSheetSectionSlots } from './types'

const props = withDefaults(defineProps<SideSheetSectionProps>(), { class: undefined })

defineSlots<SideSheetSectionSlots>()

useDialogContext('SideSheet.Footer', 'SideSheet')
const styles = sideSheetVariants()
</script>

<template>
  <footer :class="cn(styles.footer(), props.class)"><slot /></footer>
</template>
