#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { intro, log, outro } from '@clack/prompts'
import { add } from './commands/add.ts'
import { diff } from './commands/diff.ts'
import { init } from './commands/init.ts'
import { list } from './commands/list.ts'
import { theme } from './commands/theme.ts'
import { DARK_MODES, isDarkMode } from './config.ts'
import { defaultRegistryDir } from './registry.ts'

const HELP = `Usage: doro-ui <command> [items...] [options]

Commands:
  init               Create doro.json and add the base items
  add [items...]     Copy items and their dependencies into the project
  list               Show the available items and which ones are added
  diff [items...]    Compare the project copies with doro-ui
  theme check        Verify the contrast of the project theme (WCAG AA)

Options:
  --cwd <dir>        Project root (default: current directory)
  -y, --yes          Use the default answers in init
  --dark-mode <mode> Dark mode strategy in init: both, class or media
  -o, --overwrite    Replace files that differ from doro-ui
  --with-tests       Also copy the tests of each item
  --no-install       Print the install command instead of running it
  -h, --help         Show this help
  -v, --version      Show the version`

/**
 * Reads the CLI version from the package manifest.
 * @returns {string} Package version.
 */
function readVersion(): string {
  const manifest = readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
  return (JSON.parse(manifest) as { version: string }).version
}

/**
 * Parses the command line and runs the requested command.
 * @param {string[]} argv Arguments after the executable and script path.
 * @returns {Promise<number>} Process exit code.
 */
async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    allowNegative: true,
    options: {
      cwd: { type: 'string' },
      yes: { type: 'boolean', short: 'y', default: false },
      'dark-mode': { type: 'string' },
      overwrite: { type: 'boolean', short: 'o', default: false },
      'with-tests': { type: 'boolean', default: false },
      install: { type: 'boolean', default: true },
      help: { type: 'boolean', short: 'h', default: false },
      version: { type: 'boolean', short: 'v', default: false },
    },
  })

  if (values.version) {
    process.stdout.write(`${readVersion()}\n`)
    return 0
  }
  const [command, ...names] = positionals
  if (values.help || !command) {
    process.stdout.write(`${HELP}\n`)
    return values.help ? 0 : 1
  }

  const darkMode = values['dark-mode']
  if (darkMode !== undefined && !isDarkMode(darkMode)) {
    throw new Error(`Invalid --dark-mode "${darkMode}". Use ${DARK_MODES.join(', ')}.`)
  }

  const context = {
    cwd: resolve(values.cwd ?? process.cwd()),
    registryDir: defaultRegistryDir(),
  }
  const copy = {
    overwrite: values.overwrite,
    withTests: values['with-tests'],
    install: values.install,
  }

  intro(`doro-ui ${command}`)
  switch (command) {
    case 'init':
      await init({ ...context, ...copy, yes: values.yes, darkMode })
      break
    case 'add':
      await add({ ...context, ...copy, names })
      break
    case 'list':
      await list(context)
      break
    case 'diff':
      if (await diff({ ...context, names })) {
        outro('Differences found')
        return 1
      }
      break
    case 'theme':
      if (await theme({ cwd: context.cwd, action: names[0] })) {
        outro('Theme needs attention')
        return 1
      }
      break
    default:
      log.error(`Unknown command "${command}".`)
      process.stdout.write(`${HELP}\n`)
      return 1
  }
  outro('Done')
  return 0
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code
  },
  (error: unknown) => {
    log.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  },
)
