import type { ComputedRef, InjectionKey } from 'vue'
import type { ButtonDefaults } from './types'

export const buttonDefaultsKey: InjectionKey<ComputedRef<ButtonDefaults>> = Symbol('ButtonDefaults')
