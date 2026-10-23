import { cancel, isCancel, log, select, text } from '@clack/prompts'
import {
  buildConfig,
  CONFIG_FILE,
  DEFAULT_ANSWERS,
  readConfig,
  toAlias,
  writeConfig,
  type ConfigAnswers,
  type DarkMode,
  type TargetKind,
} from '../config.ts'
import { loadRegistry } from '../registry.ts'
import { addItems } from './add.ts'

export interface InitOptions {
  cwd: string
  registryDir: string
  yes: boolean
  overwrite: boolean
  withTests: boolean
  install: boolean
  darkMode?: DarkMode
}

/**
 * Creates `doro.json` and adds the base items every component relies on.
 * @param {InitOptions} options Project, registry and prompt behaviour.
 * @returns {Promise<void>} Resolves when the project is initialized or the user cancels.
 */
export async function init(options: InitOptions): Promise<void> {
  if (await readConfig(options.cwd)) {
    log.warn(`${CONFIG_FILE} already exists. Edit it directly or delete it to start over.`)
    return
  }
  const answers = options.yes
    ? { ...DEFAULT_ANSWERS, darkMode: options.darkMode ?? DEFAULT_ANSWERS.darkMode }
    : await askAnswers(options.darkMode)
  if (!answers) {
    cancel('doro-ui was not initialized.')
    return
  }
  const config = buildConfig(answers)
  await writeConfig(options.cwd, config)
  log.success(`Created ${CONFIG_FILE}`)

  const registry = await loadRegistry(options.registryDir)
  await addItems(registry, registry.init, config, options)
}

/**
 * Asks for the folders and alias where items will be copied, and the dark mode strategy.
 * @param {DarkMode | undefined} presetDarkMode Strategy given on the command line; skips that question.
 * @returns {Promise<ConfigAnswers | null>} Answers, or null when the user cancels.
 */
async function askAnswers(presetDarkMode: DarkMode | undefined): Promise<ConfigAnswers | null> {
  const srcDir = await ask('Source folder the import alias points to', DEFAULT_ANSWERS.srcDir)
  if (srcDir === null) return null
  const aliasPrefix = await ask('Import alias of that folder', DEFAULT_ANSWERS.aliasPrefix)
  if (aliasPrefix === null) return null

  const dirs: Partial<Record<TargetKind, string>> = {}
  const labels: Record<TargetKind, string> = {
    components: 'Components folder',
    composables: 'Composables folder',
    lib: 'Utilities folder',
  }
  for (const kind of Object.keys(labels) as TargetKind[]) {
    const dir = await ask(labels[kind], DEFAULT_ANSWERS[kind], (value) =>
      validateDir(value, srcDir, aliasPrefix),
    )
    if (dir === null) return null
    dirs[kind] = dir
  }

  const css = await ask('Theme CSS file', DEFAULT_ANSWERS.css)
  if (css === null) return null

  const darkMode =
    presetDarkMode ??
    (await select<DarkMode>({
      message: 'How should dark mode be enabled?',
      initialValue: DEFAULT_ANSWERS.darkMode,
      options: [
        {
          value: 'both',
          label: 'System preference, overridable',
          hint: 'follows the OS; .dark or .light on <html> forces a mode',
        },
        { value: 'class', label: 'Class only', hint: '.dark on <html>' },
        { value: 'media', label: 'System preference only', hint: 'prefers-color-scheme' },
      ],
    }))
  if (isCancel(darkMode)) return null

  return {
    srcDir,
    aliasPrefix,
    components: dirs.components ?? DEFAULT_ANSWERS.components,
    composables: dirs.composables ?? DEFAULT_ANSWERS.composables,
    lib: dirs.lib ?? DEFAULT_ANSWERS.lib,
    css,
    darkMode,
  }
}

/**
 * Asks for a text value.
 * @param {string} message Prompt message.
 * @param {string} initialValue Value shown by default.
 * @param {(value: string) => string | undefined} [validate] Returns an error message for invalid values.
 * @returns {Promise<string | null>} Answer, or null when the user cancels.
 */
async function ask(
  message: string,
  initialValue: string,
  validate?: (value: string) => string | undefined,
): Promise<string | null> {
  const value = await text({
    message,
    initialValue,
    ...(validate && {
      /**
       * Adapts the validator to the prompt, which may pass an undefined value.
       * @param {string | undefined} input Text typed by the user.
       * @returns {string | undefined} Error message, or undefined when valid.
       */
      validate: (input: string | undefined): string | undefined => validate(input ?? ''),
    }),
  })
  return isCancel(value) ? null : value
}

/**
 * Checks that a folder can be imported with the chosen alias.
 * @param {string} dir Folder typed by the user.
 * @param {string} srcDir Folder the alias points to.
 * @param {string} aliasPrefix Import alias.
 * @returns {string | undefined} Error message, or undefined when valid.
 */
function validateDir(dir: string, srcDir: string, aliasPrefix: string): string | undefined {
  try {
    toAlias(dir, srcDir, aliasPrefix)
    return undefined
  } catch (error) {
    return (error as Error).message
  }
}
