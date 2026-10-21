import SideSheetRoot from './SideSheet.vue'
import SideSheetBody from './SideSheetBody.vue'
import SideSheetFooter from './SideSheetFooter.vue'
import SideSheetHeader from './SideSheetHeader.vue'

export const SideSheet = Object.assign(SideSheetRoot, {
  Header: SideSheetHeader,
  Body: SideSheetBody,
  Footer: SideSheetFooter,
})

export { SideSheetBody, SideSheetFooter, SideSheetHeader }
export { sideSheetVariants } from './side-sheet.variants'
export type {
  SideSheetCloseReason,
  SideSheetEmits,
  SideSheetHeaderProps,
  SideSheetProps,
  SideSheetSectionProps,
  SideSheetSectionSlots,
  SideSheetSide,
  SideSheetSlots,
  SideSheetWidth,
  SideSheetWidthPreset,
} from './types'
