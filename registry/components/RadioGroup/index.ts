import RadioGroupRoot from './RadioGroup.vue'
import RadioGroupItem from './RadioGroupItem.vue'

export const RadioGroup = Object.assign(RadioGroupRoot, {
  Item: RadioGroupItem,
})

export { radioGroupKey } from './radio-context'
export { radioGroupVariants, radioVariants } from './radio-group.variants'
export type {
  RadioColor,
  RadioGroupContext,
  RadioGroupItemProps,
  RadioGroupItemSlots,
  RadioGroupOrientation,
  RadioGroupProps,
  RadioGroupSlots,
  RadioSize,
} from './types'
