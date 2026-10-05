import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Joins class values and resolves conflicting Tailwind utilities, keeping the last one.
 * @param {...ClassValue[]} inputs Strings, arrays or conditional objects of classes.
 * @returns {string} Merged class string.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
