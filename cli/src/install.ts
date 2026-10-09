import { spawn } from 'node:child_process'
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { DoroConfig } from './config.ts'
import { isTestFile, type RegistryItem } from './registry.ts'
import { targetPath, transformFile } from './transform.ts'

export type FileStatus = 'created' | 'updated' | 'unchanged' | 'skipped'

export interface FileResult {
  item: string
  target: string
  status: FileStatus
}

export interface CopyOptions {
  cwd: string
  registryDir: string
  config: DoroConfig
  overwrite: boolean
  withTests: boolean
}

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'

const LOCKFILES: ReadonlyArray<[string, PackageManager]> = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
]

/**
 * Lists the registry files of an item that should be copied.
 * @param {RegistryItem} item Registry item.
 * @param {boolean} withTests Whether test files are included.
 * @returns {string[]} Registry-relative file paths.
 */
export function selectFiles(item: RegistryItem, withTests: boolean): string[] {
  return item.files.filter((file) => withTests || !isTestFile(file))
}

/**
 * Reads a registry file and adapts it to the project configuration.
 * @param {string} registryDir Registry directory.
 * @param {string} file Registry-relative file path.
 * @param {DoroConfig} config Project configuration.
 * @returns {Promise<string>} File contents as they would be written in the project.
 */
export async function renderFile(
  registryDir: string,
  file: string,
  config: DoroConfig,
): Promise<string> {
  const source = await readFile(join(registryDir, file), 'utf8')
  return transformFile(file, source, config)
}

/**
 * Copies the files of the given items into the project. Existing files with different
 * contents are kept unless `overwrite` is set.
 * @param {RegistryItem[]} items Items to copy, already resolved with their dependencies.
 * @param {CopyOptions} options Project, registry and copy behaviour.
 * @returns {Promise<FileResult[]>} Outcome for every file.
 */
export async function copyItems(
  items: RegistryItem[],
  options: CopyOptions,
): Promise<FileResult[]> {
  const results: FileResult[] = []
  for (const item of items) {
    for (const file of selectFiles(item, options.withTests)) {
      const target = targetPath(file, options.config)
      const absolute = join(options.cwd, target)
      const contents = await renderFile(options.registryDir, file, options.config)
      const current = await readOptional(absolute)

      let status: FileStatus
      if (current === null) {
        status = 'created'
      } else if (current === contents) {
        status = 'unchanged'
      } else {
        status = options.overwrite ? 'updated' : 'skipped'
      }

      if (status === 'created' || status === 'updated') {
        await mkdir(dirname(absolute), { recursive: true })
        await writeFile(absolute, contents)
      }
      results.push({ item: item.name, target, status })
    }
  }
  return results
}

/**
 * Gathers the npm packages required by the items, without duplicates.
 * @param {RegistryItem[]} items Items being installed.
 * @param {boolean} withTests Whether the test dependencies are included.
 * @returns {{ dependencies: string[], devDependencies: string[] }} Packages grouped by dependency type.
 */
export function collectDependencies(
  items: RegistryItem[],
  withTests: boolean,
): { dependencies: string[]; devDependencies: string[] } {
  const dependencies = new Set(items.flatMap((item) => item.dependencies))
  const devDependencies = new Set(withTests ? items.flatMap((item) => item.testDependencies) : [])
  return { dependencies: [...dependencies], devDependencies: [...devDependencies] }
}

/**
 * Filters out the packages already declared in the project's `package.json`.
 * @param {string} cwd Project root.
 * @param {string[]} packages Package names to check.
 * @returns {Promise<string[]>} Packages that still need to be installed.
 */
export async function missingPackages(cwd: string, packages: string[]): Promise<string[]> {
  const raw = await readOptional(join(cwd, 'package.json'))
  if (raw === null) {
    return packages
  }
  const manifest = JSON.parse(raw) as Record<string, Record<string, string> | undefined>
  const declared = new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.devDependencies ?? {}),
    ...Object.keys(manifest.peerDependencies ?? {}),
  ])
  return packages.filter((name) => !declared.has(name))
}

/**
 * Detects the project's package manager from its lockfile, defaulting to npm.
 * @param {string} cwd Project root.
 * @returns {Promise<PackageManager>} Package manager to use.
 */
export async function detectPackageManager(cwd: string): Promise<PackageManager> {
  for (const [lockfile, manager] of LOCKFILES) {
    if (await exists(join(cwd, lockfile))) {
      return manager
    }
  }
  return 'npm'
}

/**
 * Builds the command that adds packages with the given package manager.
 * @param {PackageManager} manager Package manager.
 * @param {string[]} packages Packages to add.
 * @param {boolean} dev Whether they are development dependencies.
 * @returns {{ command: string, args: string[] }} Executable and its arguments.
 */
export function installCommand(
  manager: PackageManager,
  packages: string[],
  dev: boolean,
): { command: string; args: string[] } {
  const verb = manager === 'npm' ? 'install' : 'add'
  const flags = dev ? ['-D'] : []
  return { command: manager, args: [verb, ...flags, ...packages] }
}

/**
 * Runs the package manager to add packages, streaming its output.
 * @param {string} cwd Project root.
 * @param {PackageManager} manager Package manager.
 * @param {string[]} packages Packages to add.
 * @param {boolean} dev Whether they are development dependencies.
 * @returns {Promise<void>} Resolves when the installation succeeds.
 * @throws {Error} When the package manager exits with an error.
 */
export function runInstall(
  cwd: string,
  manager: PackageManager,
  packages: string[],
  dev: boolean,
): Promise<void> {
  const { command, args } = installCommand(manager, packages, dev)
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`"${command} ${args.join(' ')}" exited with code ${code}`))
      }
    })
  })
}

/**
 * Reads a text file if it exists.
 * @param {string} path Absolute file path.
 * @returns {Promise<string | null>} File contents, or null when the file does not exist.
 */
export async function readOptional(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null
    }
    throw error
  }
}

/**
 * Checks whether a path exists.
 * @param {string} path Absolute path.
 * @returns {Promise<boolean>} True when the path exists.
 */
async function exists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}
