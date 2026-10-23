import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { extractThemeVariables } from './stylesheet.ts'

/**
 * Reads the color variables of the Tailwind version installed in a project.
 * @param {string} cwd Project root.
 * @returns {Promise<Map<string, string>>} Variables declared in Tailwind's `theme.css`.
 * @throws {Error} When Tailwind CSS is not installed in the project.
 */
export async function readTailwindPalette(cwd: string): Promise<Map<string, string>> {
  let path: string
  try {
    path = createRequire(join(cwd, 'package.json')).resolve('tailwindcss/theme.css')
  } catch {
    throw new Error('Tailwind CSS v4 is not installed in this project.')
  }
  return extractThemeVariables(await readFile(path, 'utf8')).theme
}
