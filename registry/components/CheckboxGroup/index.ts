import Checkbox from '@doro/components/Checkbox/Checkbox.vue'
import CheckboxGroupRoot from './CheckboxGroup.vue'

export const CheckboxGroup = Object.assign(CheckboxGroupRoot, {
  Item: Checkbox,
})

export { checkboxGroupVariants } from './checkbox-group.variants'
export type { CheckboxGroupOrientation, CheckboxGroupProps, CheckboxGroupSlots } from './types'
