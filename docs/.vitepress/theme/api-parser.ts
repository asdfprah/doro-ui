export interface ApiMember {
  name: string
  type: string
  optional: boolean
  description: string
}

export interface ApiInterface {
  name: string
  description: string
  members: ApiMember[]
}

const DOCUMENTED_INTERFACE = /\/\*\*([\s\S]*?)\*\/\s*export interface (\w+)/g

/**
 * Reads the exported interfaces of a TypeScript source that have a JSDoc comment, with their
 * description and the members listed in `@property` tags.
 * @param {string} source TypeScript source.
 * @returns {ApiInterface[]} Documented interfaces in source order.
 */
export function parseApi(source: string): ApiInterface[] {
  const interfaces: ApiInterface[] = []
  for (const [, comment = '', name = ''] of source.matchAll(DOCUMENTED_INTERFACE)) {
    const { description, tags } = parseComment(comment)
    const members = tags
      .filter((tag) => tag.startsWith('@property '))
      .map((tag) => parseProperty(tag.slice('@property '.length)))
    interfaces.push({ name, description, members })
  }
  return interfaces
}

/**
 * Splits the body of a JSDoc comment into its description and its tags, joining lines that
 * continue the previous one.
 * @param {string} comment Text between `/**` and `*\/`.
 * @returns {{ description: string, tags: string[] }} Description and the full text of each tag.
 */
function parseComment(comment: string): { description: string; tags: string[] } {
  const description: string[] = []
  const tags: string[] = []
  for (const raw of comment.split('\n')) {
    const line = raw.replace(/^\s*\*\s?/, '').trim()
    if (!line) continue
    if (line.startsWith('@')) {
      tags.push(line)
    } else if (tags.length > 0) {
      tags[tags.length - 1] += ` ${line}`
    } else {
      description.push(line)
    }
  }
  return { description: description.join(' '), tags }
}

/**
 * Parses the text of a `@property` tag: `{Type} name Description` or `{Type} [name] Description`
 * for optional members. The type may contain nested braces.
 * @param {string} text Tag text after `@property`.
 * @returns {ApiMember} Parsed member.
 * @throws {Error} When the tag has no type or no name.
 */
function parseProperty(text: string): ApiMember {
  if (!text.startsWith('{')) throw new Error(`@property without a type: "${text}"`)
  let depth = 0
  let end = 0
  for (; end < text.length; end += 1) {
    const char = text.charAt(end)
    if (char === '{') depth += 1
    if (char === '}') depth -= 1
    if (depth === 0) break
  }
  const type = text.slice(1, end).trim()
  const rest = text.slice(end + 1).trim()
  const optional = rest.startsWith('[')
  const nameEnd = optional ? rest.indexOf(']') : rest.search(/\s|$/)
  const name = optional ? rest.slice(1, nameEnd) : rest.slice(0, nameEnd)
  if (!name) throw new Error(`@property without a name: "${text}"`)
  const description = rest.slice(optional ? nameEnd + 1 : nameEnd).trim()
  return { name, type, optional, description }
}
