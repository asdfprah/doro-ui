import { readFileSync } from 'node:fs'
import { defineLoader } from 'vitepress'
import { parseApi, type ApiInterface } from './api-parser.ts'

export type ApiData = Record<string, ApiInterface>

declare const data: ApiData
export { data }

export default defineLoader({
  watch: ['../../../registry/components/*/types.ts'],
  /**
   * Reads the documented interfaces of every component's `types.ts`, keyed by interface name.
   * @param {string[]} files Paths of the watched files.
   * @returns {ApiData} Interfaces by name.
   */
  load(files: string[]): ApiData {
    const api: ApiData = {}
    for (const file of files) {
      for (const item of parseApi(readFileSync(file, 'utf8'))) {
        api[item.name] = item
      }
    }
    return api
  },
})
