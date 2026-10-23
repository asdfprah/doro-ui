import { log } from '@clack/prompts'
import { isInstalled } from '../compare.ts'
import { readConfig } from '../config.ts'
import { loadRegistry } from '../registry.ts'

export interface ListOptions {
  cwd: string
  registryDir: string
}

/**
 * Prints every registry item, marking the ones already added to the project.
 * @param {ListOptions} options Project and registry locations.
 * @returns {Promise<void>} Resolves once the list is printed.
 */
export async function list(options: ListOptions): Promise<void> {
  const registry = await loadRegistry(options.registryDir)
  const config = await readConfig(options.cwd)
  const width = Math.max(...registry.items.map((item) => item.name.length))

  const lines: string[] = []
  for (const item of registry.items) {
    const installed = config ? await isInstalled(item, options.cwd, config) : false
    const mark = installed ? '●' : '○'
    lines.push(`${mark} ${item.name.padEnd(width)}  ${item.type.padEnd(10)}  ${item.description}`)
  }
  log.message(lines.join('\n'))
  if (!config) {
    log.info('Run "doro-ui init" to start adding items to this project.')
  }
}
