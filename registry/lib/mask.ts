export type MaskOutput = 'raw' | 'formatted'

/**
 * Formatting rules applied to the text of an input.
 * @property {MaskOutput} output Whether `v-model` receives the raw characters or the formatted text.
 * @property {(text: string) => string} extract Keeps the characters the mask accepts, dropping separators and any other character; it does not check positions.
 * @property {(raw: string) => string | null} format Formats raw characters for display, or returns null when a character does not fit its position or there are too many.
 */
export interface Mask {
  output: MaskOutput
  extract: (text: string) => string
  format: (raw: string) => string | null
}

/**
 * Characters accepted by one position of a pattern.
 * @property {RegExp} pattern Tested against a single character.
 * @property {(char: string) => string} [transform] Changes the accepted character, e.g. to upper case.
 */
export interface MaskToken {
  pattern: RegExp
  transform?: (char: string) => string
}

/**
 * Options of {@link patternMask}.
 * @property {Record<string, MaskToken>} [tokens] Extra or replaced tokens, keyed by the character used in the pattern.
 * @property {boolean} [reverse] Fills the pattern from the end, for values whose last characters have a fixed meaning.
 * @property {MaskOutput} [output] What `v-model` receives; `raw` by default.
 */
export interface PatternMaskOptions {
  tokens?: Record<string, MaskToken>
  reverse?: boolean
  output?: MaskOutput
}

/**
 * Options of {@link numberMask}.
 * @property {string} [thousands] Thousands separator; `.` by default.
 * @property {string} [decimal] Decimal separator; `,` by default.
 * @property {number} [decimals] Maximum number of decimals; `0` by default.
 * @property {string} [prefix] Text before the number, e.g. `$`.
 * @property {string} [suffix] Text after the number, e.g. ` kg`.
 * @property {boolean} [negative] Whether a leading minus sign is allowed.
 * @property {MaskOutput} [output] What `v-model` receives; `raw` by default, a number written with `.` as decimal separator.
 */
export interface NumberMaskOptions {
  thousands?: string
  decimal?: string
  decimals?: number
  prefix?: string
  suffix?: string
  negative?: boolean
  output?: MaskOutput
}

type Slot = { kind: 'token'; token: MaskToken } | { kind: 'literal'; char: string }

export const DEFAULT_TOKENS: Readonly<Record<string, MaskToken>> = {
  '#': { pattern: /\d/ },
  A: { pattern: /\p{L}/u },
  '*': { pattern: /[\p{L}\d]/u },
}

/**
 * Splits a pattern into token and literal positions; `\` makes the next character literal.
 * @param {string} pattern Pattern such as `##.###-#`.
 * @param {Record<string, MaskToken>} tokens Available tokens.
 * @returns {Slot[]} Positions of the pattern.
 */
function compile(pattern: string, tokens: Record<string, MaskToken>): Slot[] {
  const slots: Slot[] = []
  const chars = [...pattern]
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index] as string
    if (char === '\\' && index + 1 < chars.length) {
      index += 1
      slots.push({ kind: 'literal', char: chars[index] as string })
    } else if (tokens[char]) {
      slots.push({ kind: 'token', token: tokens[char] })
    } else {
      slots.push({ kind: 'literal', char })
    }
  }
  return slots
}

/**
 * Places raw characters into the positions of a pattern, from the start.
 * @param {string[]} raw Raw characters.
 * @param {Slot[]} slots Positions of the pattern.
 * @returns {string[] | null} Formatted characters, or null when a character does not fit or does not fit at all.
 */
function fit(raw: string[], slots: Slot[]): string[] | null {
  const output: string[] = []
  let index = 0
  for (const slot of slots) {
    if (index >= raw.length) break
    if (slot.kind === 'literal') {
      output.push(slot.char)
      continue
    }
    const char = raw[index] as string
    if (!slot.token.pattern.test(char)) return null
    output.push(slot.token.transform ? slot.token.transform(char) : char)
    index += 1
  }
  return index < raw.length ? null : output
}

/**
 * Creates a mask from one or more patterns. Each pattern character that names a token accepts
 * one character (`#` a digit, `A` a letter, `*` either), and any other character is shown as
 * is. With several patterns the shortest one that fits the raw characters is used, e.g. for
 * phone numbers of different lengths.
 * @param {string | string[]} patterns Pattern or patterns, e.g. `##.###.###-V`.
 * @param {PatternMaskOptions} [options] Tokens, direction and output.
 * @returns {Mask} The mask.
 * @throws {Error} When no pattern is given.
 */
export function patternMask(patterns: string | string[], options: PatternMaskOptions = {}): Mask {
  const tokens = { ...DEFAULT_TOKENS, ...options.tokens }
  const reverse = options.reverse ?? false
  const compiled = (Array.isArray(patterns) ? patterns : [patterns])
    .map((pattern) => compile(pattern, tokens))
    .map((slots) => (reverse ? [...slots].reverse() : slots))
    .sort((a, b) => countTokens(a) - countTokens(b))
  const longest = compiled.at(-1)
  if (!longest) {
    throw new Error('patternMask needs at least one pattern.')
  }
  const tokenList = [
    ...new Set(
      compiled.flatMap((slots) =>
        slots.flatMap((slot) => (slot.kind === 'token' ? [slot.token] : [])),
      ),
    ),
  ]

  return {
    output: options.output ?? 'raw',
    /**
     * Keeps the characters the mask accepts, skipping the pattern literals.
     * @param {string} text Typed, pasted or formatted text.
     * @returns {string} Raw characters.
     */
    extract(text) {
      const chars = reverse ? [...text].reverse() : [...text]
      const raw: string[] = []
      let position = 0
      for (const char of chars) {
        const slot = longest[position]
        if (slot?.kind === 'literal' && slot.char === char) {
          position += 1
        } else if (tokenList.some((token) => token.pattern.test(char))) {
          raw.push(char)
          position = nextTokenIndex(longest, position) + 1
        }
      }
      return (reverse ? raw.reverse() : raw).join('')
    },
    /**
     * Formats raw characters with the shortest pattern that fits them.
     * @param {string} raw Raw characters.
     * @returns {string | null} Formatted text, or null when no pattern fits.
     */
    format(raw) {
      const chars = reverse ? [...raw].reverse() : [...raw]
      for (const slots of compiled) {
        if (countTokens(slots) < chars.length) continue
        const output = fit(chars, slots)
        if (output) return (reverse ? output.reverse() : output).join('')
      }
      return null
    },
  }
}

/**
 * Counts the token positions of a pattern.
 * @param {Slot[]} slots Positions of the pattern.
 * @returns {number} Number of characters the pattern accepts.
 */
function countTokens(slots: Slot[]): number {
  return slots.filter((slot) => slot.kind === 'token').length
}

/**
 * Finds the first token position at or after an index.
 * @param {Slot[]} slots Positions of the pattern.
 * @param {number} from Index to start from.
 * @returns {number} Index of the token, or the pattern length when there is none.
 */
function nextTokenIndex(slots: Slot[], from: number): number {
  for (let index = from; index < slots.length; index += 1) {
    if (slots[index]?.kind === 'token') return index
  }
  return slots.length
}

/**
 * Creates a mask for numbers and amounts that groups thousands and limits decimals as the user
 * types. Its raw value uses `-` for negatives and `.` for decimals, e.g. `-1234.5`.
 * @param {NumberMaskOptions} [options] Separators, decimals, prefix, suffix, sign and output.
 * @returns {Mask} The mask.
 */
export function numberMask(options: NumberMaskOptions = {}): Mask {
  const thousands = options.thousands ?? '.'
  const decimal = options.decimal ?? ','
  const decimals = options.decimals ?? 0
  const prefix = options.prefix ?? ''
  const suffix = options.suffix ?? ''
  const negative = options.negative ?? false

  return {
    output: options.output ?? 'raw',
    /**
     * Keeps the sign, digits and first decimal separator, dropping the prefix, suffix and thousands separators.
     * @param {string} text Typed, pasted or formatted text.
     * @returns {string} Raw number with `.` as decimal separator.
     */
    extract(text) {
      let body = text
      if (prefix && body.includes(prefix)) body = body.replace(prefix, '')
      if (suffix && body.endsWith(suffix)) body = body.slice(0, -suffix.length)
      let sign = ''
      let digits = ''
      let hasDecimal = false
      for (const char of body) {
        if (/\d/.test(char)) {
          digits += char
        } else if (char === '-' && negative && !sign && digits === '') {
          sign = '-'
        } else if (char === decimal && decimals > 0 && !hasDecimal) {
          digits += '.'
          hasDecimal = true
        }
      }
      return sign + digits
    },
    /**
     * Groups thousands and adds the separators, prefix and suffix.
     * @param {string} raw Raw number with `.` as decimal separator.
     * @returns {string | null} Formatted number, or null when the sign or decimals are not allowed.
     */
    format(raw) {
      if (raw === '') return ''
      const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(raw)
      if (!match) return null
      const [, sign = '', integer = '', fraction] = match
      if (sign && !negative) return null
      if (fraction !== undefined && (decimals === 0 || fraction.length > decimals)) return null
      if (integer === '' && fraction === undefined) return sign
      const trimmed = integer.replace(/^0+(?=\d)/, '') || '0'
      const grouped = trimmed.replace(/\B(?=(\d{3})+(?!\d))/g, thousands)
      const decimalPart = fraction === undefined ? '' : `${decimal}${fraction}`
      return `${sign}${prefix}${grouped}${decimalPart}${suffix}`
    },
  }
}

/**
 * Finds where the caret goes in formatted text so that it stays after the same number of raw
 * characters it was after before formatting.
 * @param {Mask} mask Mask used to format the text.
 * @param {string} formatted Formatted text.
 * @param {number} count Number of raw characters before the caret.
 * @returns {number} Caret position in the formatted text.
 */
export function caretPosition(mask: Mask, formatted: string, count: number): number {
  for (let index = 0; index <= formatted.length; index += 1) {
    if (mask.extract(formatted.slice(0, index)).length >= count) return index
  }
  return formatted.length
}
