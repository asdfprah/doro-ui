import { cancel, isCancel, log, multiselect } from '@clack/prompts'
import { readConfig, type DoroConfig } from '../config.ts'
import {
  collectDependencies,
  copyItems,
  detectPackageManager,
  installCommand,
  missingPackages,
  runInstall,
  type FileResult,
} from '../install.ts'
import { loadRegistry, resolveItems, type Registry } from '../registry.ts'

export interface AddOptions {
  cwd: string
  registryDir: string
  names: string[]
  overwrite: boolean
  withTests: boolean
  install: boolean
}

const STATUS_LABEL: Record<FileResult['status'], string> = {
  created: 'created  ',
  updated: 'updated  ',
  unchanged: 'unchanged',
  skipped: 'skipped  ',
}

/**
 * Copies registry items and their dependencies into an initialized project.
 * @param {AddOptions} options Items to add and how to add them.
 * @returns {Promise<void>} Resolves when files are copied and packages installed.
 * @throws {Error} When the project has no `doro.json`.
 */
export async function add(options: AddOptions): Promise<void> {
  const config = await readConfig(options.cwd)
  if (!config) {
    throw new Error('No doro.json found. Run "doro-ui init" first.')
  }
  const registry = await loadRegistry(options.registryDir)
  const names = options.names.length > 0 ? options.names : await pickItems(registry)
  if (names.length === 0) {
    return
  }
  await addItems(registry, names, config, options)
}

/**
 * Resolves, copies and installs the given items, reporting every file and package.
 * @param {Registry} registry Loaded registry.
 * @param {string[]} names Requested item names.
 * @param {DoroConfig} config Project configuration.
 * @param {Omit<AddOptions, 'names'>} options Project, registry and copy behaviour.
 * @returns {Promise<FileResult[]>} Outcome for every file.
 */
export async function addItems(
  registry: Registry,
  names: string[],
  config: DoroConfig,
  options: Omit<AddOptions, 'names'>,
): Promise<FileResult[]> {
  const items = resolveItems(registry, names)
  const results = await copyItems(items, { ...options, config })

  log.message(results.map((result) => `${STATUS_LABEL[result.status]} ${result.target}`).join('\n'))
  if (results.some((result) => result.status === 'skipped')) {
    log.warn(
      'Skipped files differ from doro-ui. Review them with "doro-ui diff" or use --overwrite.',
    )
  }

  const { dependencies, devDependencies } = collectDependencies(items, options.withTests)
  await installPackages(options.cwd, dependencies, false, options.install)
  await installPackages(options.cwd, devDependencies, true, options.install)
  return results
}

/**
 * Installs the packages that are not yet declared in the project, or prints the command
 * when installation is disabled.
 * @param {string} cwd Project root.
 * @param {string[]} packages Packages required by the items.
 * @param {boolean} dev Whether they are development dependencies.
 * @param {boolean} install Whether to run the package manager.
 * @returns {Promise<void>} Resolves when nothing is missing or the installation finishes.
 */
async function installPackages(
  cwd: string,
  packages: string[],
  dev: boolean,
  install: boolean,
): Promise<void> {
  const missing = await missingPackages(cwd, packages)
  if (missing.length === 0) {
    return
  }
  const manager = await detectPackageManager(cwd)
  const { command, args } = installCommand(manager, missing, dev)
  if (!install) {
    log.info(`Install the required packages with:\n  ${command} ${args.join(' ')}`)
    return
  }
  log.step(`${command} ${args.join(' ')}`)
  await runInstall(cwd, manager, missing, dev)
}

/**
 * Asks the user which items to add.
 * @param {Registry} registry Loaded registry.
 * @returns {Promise<string[]>} Selected item names.
 */
async function pickItems(registry: Registry): Promise<string[]> {
  const selected = await multiselect({
    message: 'Which items do you want to add?',
    options: registry.items.map((item) => ({
      value: item.name,
      label: item.name,
      hint: item.description,
    })),
    required: true,
  })
  if (isCancel(selected)) {
    cancel('Nothing was added.')
    return []
  }
  return selected
}
