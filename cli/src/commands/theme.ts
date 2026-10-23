import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { log } from '@clack/prompts'
import { readConfig } from '../config.ts'
import { checkTheme, WCAG_AA, type ContrastResult } from '../theme/check.ts'
import { readTailwindPalette } from '../theme/palette.ts'

export interface ThemeOptions {
  cwd: string
  action: string | undefined
}

/**
 * Runs a theme action. `check` resolves the project theme and verifies that every text color
 * is readable on its background (WCAG AA) in light and dark mode.
 * @param {ThemeOptions} options Project root and action to run.
 * @returns {Promise<boolean>} True when the check found problems.
 * @throws {Error} When the action is unknown, the project is not initialized or the theme file is missing.
 */
export async function theme(options: ThemeOptions): Promise<boolean> {
  if (options.action !== 'check') {
    throw new Error('Usage: doro-ui theme check')
  }
  const config = await readConfig(options.cwd)
  if (!config) {
    throw new Error('No doro.json found. Run "doro-ui init" first.')
  }
  const css = await readFile(join(options.cwd, config.css), 'utf8').catch(() => {
    throw new Error(`Theme file ${config.css} not found. Run "doro-ui add theme".`)
  })
  const palette = await readTailwindPalette(options.cwd)
  const { results, errors } = checkTheme(css, palette)

  log.message(results.map(formatResult).join('\n'))
  for (const error of errors) {
    log.error(`${error.mode}: ${error.foreground} on ${error.background}: ${error.error}`)
  }
  const failures = results.filter((result) => !result.passes)
  if (failures.length > 0) {
    log.warn(
      `${failures.length} pair(s) below ${WCAG_AA}:1. Pick another base color or set the -foreground variable explicitly.`,
    )
  } else if (errors.length === 0) {
    log.success(`Every pair reaches ${WCAG_AA}:1 (WCAG AA).`)
  }
  return failures.length > 0 || errors.length > 0
}

/**
 * Formats one contrast result as a line of the report.
 * @param {ContrastResult} result Checked pair.
 * @returns {string} Report line.
 */
function formatResult(result: ContrastResult): string {
  const mark = result.passes ? '✓' : '✗'
  const pair = `${result.foreground} on ${result.background}`
  return `${mark} ${result.mode.padEnd(5)} ${result.ratio.toFixed(2).padStart(5)}  ${pair}`
}
