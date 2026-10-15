import type { ComputedRef, InjectionKey } from 'vue'
import type { CheckboxGroupContext } from './types'

export const checkboxGroupKey: InjectionKey<ComputedRef<CheckboxGroupContext>> =
  Symbol('CheckboxGroup')
