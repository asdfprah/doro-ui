import DropdownMenuRoot from './DropdownMenu.vue'
import DropdownMenuGroup from './DropdownMenuGroup.vue'
import DropdownMenuItem from './DropdownMenuItem.vue'
import DropdownMenuLabel from './DropdownMenuLabel.vue'
import DropdownMenuSeparator from './DropdownMenuSeparator.vue'

export const DropdownMenu = Object.assign(DropdownMenuRoot, {
  Item: DropdownMenuItem,
  Separator: DropdownMenuSeparator,
  Label: DropdownMenuLabel,
  Group: DropdownMenuGroup,
})

export { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator }
export { dropdownMenuKey, useDropdownMenuContext } from './dropdown-menu-context'
export { dropdownMenuVariants } from './dropdown-menu.variants'
export type {
  DropdownMenuContext,
  DropdownMenuEmits,
  DropdownMenuGroupProps,
  DropdownMenuItemColor,
  DropdownMenuItemEmits,
  DropdownMenuItemProps,
  DropdownMenuPartProps,
  DropdownMenuPartSlots,
  DropdownMenuProps,
  DropdownMenuSelectEvent,
  DropdownMenuSlots,
} from './types'
