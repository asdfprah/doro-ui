import type { ComputedRef, InjectionKey } from 'vue'
import type { RadioGroupContext } from './types'

export const radioGroupKey: InjectionKey<ComputedRef<RadioGroupContext>> = Symbol('RadioGroup')
