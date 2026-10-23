import BottomSheetRoot from './BottomSheet.vue'
import BottomSheetBody from './BottomSheetBody.vue'
import BottomSheetFooter from './BottomSheetFooter.vue'
import BottomSheetHeader from './BottomSheetHeader.vue'

export const BottomSheet = Object.assign(BottomSheetRoot, {
  Header: BottomSheetHeader,
  Body: BottomSheetBody,
  Footer: BottomSheetFooter,
})

export { bottomSheetVariants } from './bottom-sheet.variants'
export { useSheetDrag, type SheetDragOptions, type SheetDragReturn } from './use-sheet-drag'
export type {
  BottomSheetCloseReason,
  BottomSheetEmits,
  BottomSheetHeaderProps,
  BottomSheetProps,
  BottomSheetSectionProps,
  BottomSheetSectionSlots,
  BottomSheetSlots,
} from './types'
