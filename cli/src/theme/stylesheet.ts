export type CssNode =
  | { kind: 'block'; prelude: string; children: CssNode[] }
  | { kind: 'declaration'; property: string; value: string }

export interface ThemeVariables {
  theme: Map<string, string>
  light: Map<string, string>
  dark: Map<string, string>
}

const DARK_QUERY = /prefers-color-scheme:\s*dark/

/**
 * Parses a stylesheet into nested blocks (rules and at-rules) and declarations. Comments are
 * ignored; at-rules without a block, such as `@import`, are skipped.
 * @param {string} css Stylesheet contents.
 * @returns {CssNode[]} Top-level nodes.
 * @throws {Error} When braces are unbalanced.
 */
export function parseStylesheet(css: string): CssNode[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let index = 0

  /**
   * Parses nodes until the end of the stylesheet or the closing brace of the current block.
   * @param {boolean} nested Whether a closing brace is expected.
   * @returns {CssNode[]} Parsed nodes.
   */
  const parseNodes = (nested: boolean): CssNode[] => {
    const nodes: CssNode[] = []
    let start = index
    while (index < source.length) {
      const char = source.charAt(index)
      if (char === '{') {
        const prelude = source.slice(start, index).trim()
        index += 1
        nodes.push({ kind: 'block', prelude, children: parseNodes(true) })
        start = index
      } else if (char === ';' || char === '}') {
        addDeclaration(nodes, source.slice(start, index))
        index += 1
        if (char === '}') {
          if (!nested) throw new Error('Unexpected "}" in stylesheet')
          return nodes
        }
        start = index
      } else {
        index += 1
      }
    }
    if (nested) throw new Error('Missing "}" in stylesheet')
    addDeclaration(nodes, source.slice(start))
    return nodes
  }

  return parseNodes(false)
}

/**
 * Collects the custom properties of a theme: the `@theme` blocks, the light values declared on
 * `:root`, and the dark values declared on `.dark`, on `:root:not(.light)` or on `:root` inside a
 * `prefers-color-scheme: dark` media query. Dark values include the light ones they do not override.
 * @param {string} css Theme stylesheet.
 * @returns {ThemeVariables} Custom properties grouped by where they apply.
 */
export function extractThemeVariables(css: string): ThemeVariables {
  const result: ThemeVariables = { theme: new Map(), light: new Map(), dark: new Map() }
  const darkOnly = new Map<string, string>()

  /**
   * Walks the nodes and stores the custom properties of the relevant blocks.
   * @param {CssNode[]} nodes Nodes to walk.
   * @param {boolean} inDarkQuery Whether the nodes are inside a dark media query.
   * @returns {void}
   */
  const walk = (nodes: CssNode[], inDarkQuery: boolean): void => {
    for (const node of nodes) {
      if (node.kind !== 'block') continue
      const selector = node.prelude
      if (selector.startsWith('@theme')) {
        collect(node.children, result.theme)
      } else if (selector.startsWith('@media')) {
        walk(node.children, inDarkQuery || DARK_QUERY.test(selector))
      } else if (selector.startsWith('@')) {
        walk(node.children, inDarkQuery)
      } else if (inDarkQuery && selector.startsWith(':root')) {
        collect(node.children, darkOnly)
      } else if (selector === '.dark') {
        collect(node.children, darkOnly)
      } else if (selector === ':root') {
        collect(node.children, result.light)
      }
    }
  }

  walk(parseStylesheet(css), false)
  result.dark = new Map([...result.light, ...darkOnly])
  return result
}

/**
 * Adds a declaration from raw text when it has a property and a value.
 * @param {CssNode[]} nodes Nodes of the current block.
 * @param {string} text Raw declaration text.
 * @returns {void}
 */
function addDeclaration(nodes: CssNode[], text: string): void {
  const colon = text.indexOf(':')
  const property = text.slice(0, colon).trim()
  if (colon <= 0 || property.startsWith('@')) {
    return
  }
  nodes.push({ kind: 'declaration', property, value: text.slice(colon + 1).trim() })
}

/**
 * Copies the custom property declarations of a block into a map.
 * @param {CssNode[]} nodes Children of the block.
 * @param {Map<string, string>} target Map that receives the properties.
 * @returns {void}
 */
function collect(nodes: CssNode[], target: Map<string, string>): void {
  for (const node of nodes) {
    if (node.kind === 'declaration' && node.property.startsWith('--')) {
      target.set(node.property, node.value)
    }
  }
}
