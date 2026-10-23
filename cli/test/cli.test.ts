import { execFile } from 'node:child_process'
import { mkdir, readFile, symlink, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'
import { tempDir, writeFiles } from './helpers.ts'

const ENTRY = fileURLToPath(new URL('../src/index.ts', import.meta.url))
const TAILWIND = fileURLToPath(new URL('../../node_modules/tailwindcss', import.meta.url))
const run = promisify(execFile)

/**
 * Runs the CLI from source and captures its result without throwing on failure.
 * @param {string[]} args CLI arguments.
 * @returns {Promise<{ code: number, output: string }>} Exit code and combined output.
 */
async function cli(args: string[]): Promise<{ code: number; output: string }> {
  try {
    const { stdout, stderr } = await run(process.execPath, [ENTRY, ...args])
    return { code: 0, output: stdout + stderr }
  } catch (error) {
    const failure = error as { code: number; stdout: string; stderr: string }
    return { code: failure.code, output: failure.stdout + failure.stderr }
  }
}

describe('doro-ui CLI', () => {
  it('prints the version and help', async () => {
    const manifest = JSON.parse(
      await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
    )
    expect((await cli(['--version'])).output.trim()).toBe(manifest.version)
    expect((await cli(['--help'])).output).toContain('Usage: doro-ui <command>')
  })

  it('fails on unknown commands', async () => {
    const result = await cli(['publish'])
    expect(result.code).toBe(1)
    expect(result.output).toContain('Unknown command "publish"')
  })

  it('asks to run init before add', async () => {
    const cwd = await tempDir('cli')
    const result = await cli(['add', 'cn', '--cwd', cwd, '--no-install'])
    expect(result.code).toBe(1)
    expect(result.output).toContain('Run "doro-ui init" first')
  })

  it('applies the dark mode given on the command line to the theme', async () => {
    const cwd = await tempDir('cli')
    const init = await cli(['init', '--yes', '--dark-mode', 'media', '--no-install', '--cwd', cwd])
    expect(init.code).toBe(0)
    expect(JSON.parse(await readFile(join(cwd, 'doro.json'), 'utf8')).darkMode).toBe('media')
    const theme = await readFile(join(cwd, 'src/assets/doro-theme.css'), 'utf8')
    expect(theme).toContain('@custom-variant dark (@media (prefers-color-scheme: dark));')
    expect(theme).not.toContain('.dark {')
    expect((await cli(['diff', '--cwd', cwd])).code).toBe(0)
  })

  it('checks the contrast of the project theme', async () => {
    const cwd = await tempDir('cli')
    await mkdir(join(cwd, 'node_modules'))
    await symlink(TAILWIND, join(cwd, 'node_modules/tailwindcss'))
    await cli(['init', '--yes', '--no-install', '--cwd', cwd])

    const passing = await cli(['theme', 'check', '--cwd', cwd])
    expect(passing.code).toBe(0)
    expect(passing.output).toContain('Every pair reaches 4.5:1')

    const themeFile = join(cwd, 'src/assets/doro-theme.css')
    const css = await readFile(themeFile, 'utf8')
    await writeFile(themeFile, css.replace(':root {', ':root {\n  --primary-foreground: #000000;'))
    const failing = await cli(['theme', 'check', '--cwd', cwd])
    expect(failing.code).toBe(1)
    expect(failing.output).toMatch(
      /✗ light\s+4\.00\s+--color-primary-foreground on --color-primary/,
    )
  })

  it('rejects unknown theme actions', async () => {
    const result = await cli(['theme', 'fix'])
    expect(result.code).toBe(1)
    expect(result.output).toContain('Usage: doro-ui theme check')
  })

  it('rejects unsupported dark modes', async () => {
    const cwd = await tempDir('cli')
    const result = await cli(['init', '--yes', '--dark-mode', 'auto', '--cwd', cwd])
    expect(result.code).toBe(1)
    expect(result.output).toContain('Invalid --dark-mode "auto"')
  })

  it('initializes a project, lists, re-adds and diffs items', async () => {
    const cwd = await tempDir('cli')
    await writeFiles(cwd, { 'package.json': JSON.stringify({ name: 'app' }) })

    const init = await cli(['init', '--yes', '--no-install', '--cwd', cwd])
    expect(init.code).toBe(0)
    expect(init.output).toContain('npm install clsx tailwind-merge')
    const config = JSON.parse(await readFile(join(cwd, 'doro.json'), 'utf8'))
    expect(config.aliases.components).toBe('@/components/ui')
    const cnFile = join(cwd, 'src/lib/cn.ts')
    expect(await readFile(cnFile, 'utf8')).toContain('export function cn')
    expect(await readFile(join(cwd, 'src/assets/doro-theme.css'), 'utf8')).toContain(
      '@theme inline',
    )
    expect(init.output).toContain(
      'theme: Requires Tailwind CSS v4. Import src/assets/doro-theme.css',
    )
    expect(config.darkMode).toBe('both')
    expect(init.output).toContain('Dark mode (both): follows the operating system preference;')

    expect((await cli(['list', '--cwd', cwd])).output).toMatch(/● theme/)
    const again = await cli(['add', 'theme', '--cwd', cwd, '--no-install'])
    expect(again.output).toContain('unchanged src/assets/doro-theme.css')
    expect(again.output).not.toContain('Requires Tailwind')
    expect((await cli(['diff', '--cwd', cwd])).code).toBe(0)

    await writeFile(cnFile, 'export const cn = 1\n')
    const diff = await cli(['diff', 'cn', '--cwd', cwd])
    expect(diff.code).toBe(1)
    expect(diff.output).toContain('-export const cn = 1')
  })
})
