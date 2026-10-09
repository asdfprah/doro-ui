import { hexToOklch, type Oklch } from './color.ts'

export type Variables = ReadonlyMap<string, string>

type ValueNode =
  | { kind: 'number'; value: number; unit: string }
  | { kind: 'ident'; value: string }
  | { kind: 'hash'; value: string }
  | { kind: 'operator'; value: string }
  | { kind: 'call'; name: string; args: ValueNode[] }

type Channels = Readonly<Record<'l' | 'c' | 'h' | 'alpha', number>>

type ChannelKind = 'l' | 'c' | 'h' | 'alpha'

const NAMED_COLORS: Readonly<Record<string, Oklch>> = {
  white: { l: 1, c: 0, h: 0, alpha: 1 },
  black: { l: 0, c: 0, h: 0, alpha: 1 },
  transparent: { l: 0, c: 0, h: 0, alpha: 0 },
}

const PERCENT_REFERENCE: Readonly<Record<ChannelKind, number>> = { l: 1, c: 0.4, h: 1, alpha: 1 }

/**
 * Resolves a CSS color value, following `var()` references and their fallbacks.
 * Supports hexadecimal colors, `white`, `black`, `transparent`, `oklch()` including the
 * relative `oklch(from …)` form, and `calc()`, `clamp()`, `min()` and `max()` in its channels.
 * @param {string} value CSS value.
 * @param {Variables} variables Custom properties available to `var()`.
 * @returns {Oklch} Resolved color.
 * @throws {Error} When the value uses unsupported syntax, an undefined variable without fallback or a circular reference.
 */
export function resolveColor(value: string, variables: Variables): Oklch {
  return new Resolver(variables).color(parseValue(value))
}

/**
 * Parses a CSS value into a tree of numbers, identifiers, hashes, operators and function calls.
 * Parentheses without a function name become calls named `''`.
 * @param {string} value CSS value.
 * @returns {ValueNode[]} Top-level nodes.
 * @throws {Error} When parentheses are unbalanced or a character is not supported.
 */
function parseValue(value: string): ValueNode[] {
  let index = 0

  /**
   * Parses nodes until the end of the value or the closing parenthesis of the current call.
   * @param {boolean} nested Whether a closing parenthesis is expected.
   * @returns {ValueNode[]} Parsed nodes.
   */
  const parseList = (nested: boolean): ValueNode[] => {
    const nodes: ValueNode[] = []
    while (index < value.length) {
      const char = value.charAt(index)
      if (/\s/.test(char)) {
        index += 1
      } else if (char === ')') {
        if (!nested) throw new Error(`Unexpected ")" in "${value}"`)
        index += 1
        return nodes
      } else if (char === '(') {
        index += 1
        nodes.push({ kind: 'call', name: '', args: parseList(true) })
      } else if (
        /[\d.]/.test(char) ||
        (char === '-' && /[\d.]/.test(value.charAt(index + 1)) && startsNumber(nodes))
      ) {
        const match = /^(-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?)([a-z%]*)/i.exec(value.slice(index))
        if (!match) throw new Error(`Invalid number in "${value}"`)
        nodes.push({
          kind: 'number',
          value: Number(match[1]),
          unit: (match[2] ?? '').toLowerCase(),
        })
        index += match[0].length
      } else if (char === '#') {
        const match = /^#[0-9a-f]+/i.exec(value.slice(index))
        if (!match) throw new Error(`Invalid color in "${value}"`)
        nodes.push({ kind: 'hash', value: match[0] })
        index += match[0].length
      } else if (/[a-z_-]/i.test(char) && !(char === '-' && value.charAt(index + 1) === ' ')) {
        const match = /^-*[a-z_][\w-]*/i.exec(value.slice(index))
        if (!match) throw new Error(`Invalid identifier in "${value}"`)
        index += match[0].length
        if (value.charAt(index) === '(') {
          index += 1
          nodes.push({ kind: 'call', name: match[0].toLowerCase(), args: parseList(true) })
        } else {
          nodes.push({ kind: 'ident', value: match[0] })
        }
      } else if ('+-*/,'.includes(char)) {
        nodes.push({ kind: 'operator', value: char })
        index += 1
      } else {
        throw new Error(`Unsupported character "${char}" in "${value}"`)
      }
    }
    if (nested) throw new Error(`Missing ")" in "${value}"`)
    return nodes
  }

  return parseList(false)
}

/**
 * Tells whether a `-` starts a negative number rather than a subtraction, which is the case
 * at the beginning of an expression or right after an operator.
 * @param {ValueNode[]} previous Nodes parsed so far in the current list.
 * @returns {boolean} True when the `-` belongs to a number.
 */
function startsNumber(previous: ValueNode[]): boolean {
  const last = previous.at(-1)
  return last === undefined || last.kind === 'operator'
}

/**
 * Splits nodes at a top-level operator such as `,` or `/`.
 * @param {ValueNode[]} nodes Nodes to split.
 * @param {string} separator Operator that separates the groups.
 * @returns {ValueNode[][]} Groups of nodes.
 */
function split(nodes: ValueNode[], separator: string): ValueNode[][] {
  const groups: ValueNode[][] = [[]]
  for (const node of nodes) {
    if (node.kind === 'operator' && node.value === separator) {
      groups.push([])
    } else {
      groups.at(-1)?.push(node)
    }
  }
  return groups
}

/**
 * Evaluates parsed CSS values against a set of custom properties, tracking the variables being
 * resolved to detect circular references.
 */
class Resolver {
  readonly #variables: Variables
  readonly #resolving: string[] = []

  /**
   * Creates a resolver bound to a set of custom properties.
   * @param {Variables} variables Custom properties available to `var()`.
   */
  constructor(variables: Variables) {
    this.#variables = variables
  }

  /**
   * Evaluates nodes that must produce exactly one color.
   * @param {ValueNode[]} nodes Value nodes.
   * @returns {Oklch} Resolved color.
   * @throws {Error} When the nodes are not a single supported color.
   */
  color(nodes: ValueNode[]): Oklch {
    const [node, ...rest] = nodes
    if (!node || rest.length > 0) {
      throw new Error('Expected a single color value')
    }
    if (node.kind === 'hash') {
      return hexToOklch(node.value)
    }
    if (node.kind === 'ident' && NAMED_COLORS[node.value.toLowerCase()]) {
      return { ...(NAMED_COLORS[node.value.toLowerCase()] as Oklch) }
    }
    if (node.kind === 'call' && node.name === 'var') {
      return this.#withVariable(node.args, (resolved) => this.color(resolved))
    }
    if (node.kind === 'call' && node.name === 'oklch') {
      return this.#oklch(node.args)
    }
    throw new Error(`Unsupported color "${describe(node)}"`)
  }

  /**
   * Evaluates the arguments of `oklch()`, in absolute or relative (`from`) form.
   * @param {ValueNode[]} args Arguments of the call.
   * @returns {Oklch} Resolved color.
   * @throws {Error} When the channels are missing.
   */
  #oklch(args: ValueNode[]): Oklch {
    const [components = [], alphaNodes] = split(args, '/')
    let channels: Channels = { l: 0, c: 0, h: 0, alpha: 1 }
    let rest = components
    const [first, origin] = components
    if (first?.kind === 'ident' && first.value === 'from' && origin) {
      channels = this.color([origin])
      rest = components.slice(2)
    }
    const [l, c, h] = rest
    if (!l || !c || !h || rest.length !== 3) {
      throw new Error('oklch() needs lightness, chroma and hue')
    }
    const hue = this.#channel([h], channels, 'h')
    return {
      l: this.#channel([l], channels, 'l'),
      c: Math.max(0, this.#channel([c], channels, 'c')),
      h: ((hue % 360) + 360) % 360,
      alpha: alphaNodes ? this.#channel(alphaNodes, channels, 'alpha') : channels.alpha,
    }
  }

  /**
   * Evaluates one channel of `oklch()`; a bare percentage is scaled to the channel range.
   * @param {ValueNode[]} nodes Channel nodes.
   * @param {Channels} channels Channels of the origin color, for the relative form.
   * @param {ChannelKind} kind Channel being evaluated.
   * @returns {number} Channel value.
   */
  #channel(nodes: ValueNode[], channels: Channels, kind: ChannelKind): number {
    const [node] = nodes
    if (nodes.length === 1 && node?.kind === 'number' && node.unit === '%') {
      return (node.value / 100) * PERCENT_REFERENCE[kind]
    }
    if (nodes.length === 1 && node?.kind === 'ident' && node.value === 'none') {
      return 0
    }
    return this.number(nodes, channels)
  }

  /**
   * Evaluates a numeric expression with `+`, `-`, `*`, `/`, parentheses, channel keywords and
   * the `calc()`, `clamp()`, `min()`, `max()` and `var()` functions.
   * @param {ValueNode[]} nodes Expression nodes.
   * @param {Channels} channels Values of the `l`, `c`, `h` and `alpha` keywords.
   * @returns {number} Result of the expression.
   * @throws {Error} When the expression is malformed or uses unsupported syntax.
   */
  number(nodes: ValueNode[], channels: Channels): number {
    let index = 0

    /**
     * Parses a sum or subtraction of terms.
     * @returns {number} Value of the expression.
     */
    const expression = (): number => {
      let result = term()
      for (
        let node = nodes[index];
        node?.kind === 'operator' && '+-'.includes(node.value);
        node = nodes[index]
      ) {
        index += 1
        result = node.value === '+' ? result + term() : result - term()
      }
      return result
    }

    /**
     * Parses a product or division of factors.
     * @returns {number} Value of the term.
     */
    const term = (): number => {
      let result = factor()
      for (
        let node = nodes[index];
        node?.kind === 'operator' && '*/'.includes(node.value);
        node = nodes[index]
      ) {
        index += 1
        result = node.value === '*' ? result * factor() : result / factor()
      }
      return result
    }

    /**
     * Parses a number, a channel keyword or a function call.
     * @returns {number} Value of the factor.
     * @throws {Error} When the factor is not supported.
     */
    const factor = (): number => {
      const node = nodes[index]
      index += 1
      if (node?.kind === 'number') {
        return node.unit === '%' ? node.value / 100 : node.value
      }
      if (node?.kind === 'ident' && node.value in channels) {
        return channels[node.value as ChannelKind]
      }
      if (node?.kind === 'call') {
        return this.#numericCall(node, channels)
      }
      throw new Error(
        `Unexpected "${node ? describe(node) : 'end of expression'}" in a calculation`,
      )
    }

    const result = expression()
    if (index !== nodes.length) {
      throw new Error(`Unexpected "${describe(nodes[index] as ValueNode)}" in a calculation`)
    }
    return result
  }

  /**
   * Evaluates a function call inside a numeric expression.
   * @param {Extract<ValueNode, { kind: 'call' }>} call Function call node.
   * @param {Channels} channels Values of the channel keywords.
   * @returns {number} Result of the call.
   * @throws {Error} When the function is not supported or has the wrong arguments.
   */
  #numericCall(call: Extract<ValueNode, { kind: 'call' }>, channels: Channels): number {
    if (call.name === '' || call.name === 'calc') {
      return this.number(call.args, channels)
    }
    if (call.name === 'var') {
      return this.#withVariable(call.args, (resolved) => this.number(resolved, channels))
    }
    const values = split(call.args, ',').map((group) => this.number(group, channels))
    if (call.name === 'min') return Math.min(...values)
    if (call.name === 'max') return Math.max(...values)
    if (call.name === 'clamp') {
      const [low, value, high] = values
      if (low === undefined || value === undefined || high === undefined || values.length !== 3) {
        throw new Error('clamp() needs three arguments')
      }
      return Math.max(low, Math.min(value, high))
    }
    throw new Error(`Unsupported function "${call.name}()"`)
  }

  /**
   * Resolves the arguments of `var()` and evaluates the referenced value or the fallback.
   * @template T
   * @param {ValueNode[]} args Arguments of `var()`.
   * @param {(nodes: ValueNode[]) => T} evaluate Evaluates the resolved nodes.
   * @returns {T} Result of the evaluation.
   * @throws {Error} When the variable is undefined without fallback or refers to itself.
   */
  #withVariable<T>(args: ValueNode[], evaluate: (nodes: ValueNode[]) => T): T {
    const [nameNode, ...rest] = args
    if (nameNode?.kind !== 'ident' || !nameNode.value.startsWith('--')) {
      throw new Error('var() needs a custom property name')
    }
    const name = nameNode.value
    const fallback = rest[0]?.kind === 'operator' && rest[0].value === ',' ? rest.slice(1) : null
    const raw = this.#variables.get(name)
    if (raw === undefined) {
      if (!fallback) {
        throw new Error(`Undefined variable ${name}`)
      }
      return evaluate(fallback)
    }
    if (this.#resolving.includes(name)) {
      throw new Error(`Circular reference: ${[...this.#resolving, name].join(' -> ')}`)
    }
    this.#resolving.push(name)
    try {
      return evaluate(parseValue(raw))
    } finally {
      this.#resolving.pop()
    }
  }
}

/**
 * Describes a node for error messages.
 * @param {ValueNode} node Value node.
 * @returns {string} Short text representation.
 */
function describe(node: ValueNode): string {
  switch (node.kind) {
    case 'number':
      return `${node.value}${node.unit}`
    case 'call':
      return `${node.name}()`
    default:
      return node.value
  }
}
