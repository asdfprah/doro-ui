import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseApi } from '../docs/.vitepress/theme/api-parser'

const componentsDir = new URL('../registry/components/', import.meta.url)

describe('parseApi', () => {
  it('reads the description and members of documented interfaces', () => {
    const [api] = parseApi(`
/**
 * Props of the Thing component. Native attributes go to
 * the root element.
 * @property {string} label Visible text.
 * @property {(scope: { open: boolean }) => unknown} [trigger] Element that opens it; \`click\`
 *   by default.
 */
export interface ThingProps {}
`)
    expect(api).toEqual({
      name: 'ThingProps',
      description: 'Props of the Thing component. Native attributes go to the root element.',
      members: [
        { name: 'label', type: 'string', optional: false, description: 'Visible text.' },
        {
          name: 'trigger',
          type: '(scope: { open: boolean }) => unknown',
          optional: true,
          description: 'Element that opens it; `click` by default.',
        },
      ],
    })
  })

  it('ignores interfaces without JSDoc and tags other than @property', () => {
    expect(
      parseApi('export interface Plain {}\n/** Note. @deprecated */\nexport interface Old {}'),
    ).toEqual([{ name: 'Old', description: 'Note. @deprecated', members: [] }])
  })
})

describe('component API docs', () => {
  const entries = readdirSync(componentsDir).map((dir) => ({
    dir,
    source: readFileSync(new URL(`${dir}/types.ts`, componentsDir), 'utf8'),
  }))

  it.each(entries)('documents every props, events and slots interface of $dir', ({ source }) => {
    const exported = [...source.matchAll(/export interface (\w+(?:Props|Emits|Slots))\b/g)].map(
      (match) => match[1],
    )
    const documented = parseApi(source)
    for (const name of exported) {
      const api = documented.find((item) => item.name === name)
      expect(api, `${name} has no JSDoc`).toBeDefined()
      expect(api?.description, `${name} has no description`).not.toBe('')
      for (const member of api?.members ?? []) {
        expect(member.description, `${name}.${member.name} has no description`).not.toBe('')
      }
    }
  })
})
