export type ValidationRule = (value: unknown, params: string[]) => boolean

/**
 * Rule that failed during a validation.
 * @property {string} rule Rule name, e.g. `min_length`.
 * @property {string[]} params Parameters the rule received, e.g. `['3']`.
 */
export interface ValidationError {
  rule: string
  params: string[]
}

/**
 * Outcome of a validation.
 * @property {boolean} valid Whether every rule passed.
 * @property {ValidationError[]} errors Rules that failed, in the order they were declared.
 */
export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

/**
 * Options of {@link validate}.
 * @property {Record<string, ValidationRule>} [rules] Extra rules, available by name next to the built-in ones.
 */
export interface ValidateOptions {
  rules?: Record<string, ValidationRule>
}

const PARAM_COUNT: Readonly<Record<string, number>> = {
  after_date: 1,
  after_or_equal_date: 1,
  before_date: 1,
  before_or_equal_date: 1,
  date_equals: 1,
  min_value: 1,
  max_value: 1,
  between_value: 2,
  min_length: 1,
  max_length: 1,
  different: 1,
}

/**
 * Tells whether a value counts as empty: null, undefined, an empty or blank string, or an empty array.
 * @param {unknown} value Value to check.
 * @returns {boolean} True when the value is empty.
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/**
 * Converts a value to a finite number when it is a number or a numeric string.
 * @param {unknown} value Value to convert.
 * @returns {number | null} The number, or null when the value is not numeric.
 */
function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value)
    return Number.isFinite(number) ? number : null
  }
  return null
}

/**
 * Converts a value to a valid date when it is a Date, a timestamp or a date string.
 * @param {unknown} value Value to convert.
 * @returns {Date | null} The date, or null when the value is not a valid date.
 */
function toDate(value: unknown): Date | null {
  if (!(value instanceof Date) && typeof value !== 'string' && typeof value !== 'number') {
    return null
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/**
 * Compares a value with a reference date.
 * @param {unknown} value Value to compare.
 * @param {string | undefined} reference Reference date.
 * @param {(difference: number) => boolean} check Receives `value - reference` in milliseconds.
 * @returns {boolean} False when either date is invalid, otherwise the result of `check`.
 */
function compareDates(
  value: unknown,
  reference: string | undefined,
  check: (difference: number) => boolean,
): boolean {
  const date = toDate(value)
  const other = toDate(reference)
  return date !== null && other !== null && check(date.getTime() - other.getTime())
}

/**
 * Measures a string or an array.
 * @param {unknown} value Value to measure.
 * @returns {number} Number of characters or items; other values are measured as text.
 */
function lengthOf(value: unknown): number {
  return Array.isArray(value) ? value.length : [...String(value)].length
}

/**
 * Compares a number with a numeric parameter.
 * @param {unknown} value Value to compare.
 * @param {string | undefined} limit Numeric parameter.
 * @param {(value: number, limit: number) => boolean} check Comparison.
 * @returns {boolean} False when either side is not numeric, otherwise the result of `check`.
 */
function compareNumbers(
  value: unknown,
  limit: string | undefined,
  check: (value: number, limit: number) => boolean,
): boolean {
  const number = toNumber(value)
  const bound = toNumber(limit)
  return number !== null && bound !== null && check(number, bound)
}

export const rules: Readonly<Record<string, ValidationRule>> = {
  required: (value) => !isEmpty(value),
  nullable: () => true,
  email: (value) => /^\S+@\S+\.\S+$/.test(String(value)),
  alpha: (value) => /^\p{L}+$/u.test(String(value)),
  alpha_dash: (value) => /^[\p{L}_-]+$/u.test(String(value)),
  alpha_numeric: (value) => /^[\p{L}\p{N}]+$/u.test(String(value)),
  min_length: (value, [min]) => compareNumbers(lengthOf(value), min, (a, b) => a >= b),
  max_length: (value, [max]) => compareNumbers(lengthOf(value), max, (a, b) => a <= b),
  is_number: (value) => toNumber(value) !== null,
  integer: (value) => Number.isInteger(toNumber(value)),
  min_value: (value, [min]) => compareNumbers(value, min, (a, b) => a >= b),
  max_value: (value, [max]) => compareNumbers(value, max, (a, b) => a <= b),
  between_value: (value, [min, max]) =>
    compareNumbers(value, min, (a, b) => a >= b) && compareNumbers(value, max, (a, b) => a <= b),
  is_boolean: (value) => [true, false, 1, 0, '1', '0', 'true', 'false'].includes(value as never),
  different: (value, [other]) => String(value) !== other,
  is_date: (value) => toDate(value) !== null,
  after_date: (value, [date]) => compareDates(value, date, (diff) => diff > 0),
  after_or_equal_date: (value, [date]) => compareDates(value, date, (diff) => diff >= 0),
  before_date: (value, [date]) => compareDates(value, date, (diff) => diff < 0),
  before_or_equal_date: (value, [date]) => compareDates(value, date, (diff) => diff <= 0),
  date_equals: (value, [date]) => compareDates(value, date, (diff) => diff === 0),
}

/**
 * Splits a rule declaration such as `between_value:1,5` into its name and parameters.
 * @param {string} declaration Rule declaration.
 * @returns {ValidationError} Rule name and parameters.
 */
function parseRule(declaration: string): ValidationError {
  const separator = declaration.indexOf(':')
  if (separator === -1) {
    return { rule: declaration.trim(), params: [] }
  }
  return {
    rule: declaration.slice(0, separator).trim(),
    params: declaration
      .slice(separator + 1)
      .split(',')
      .map((param) => param.trim()),
  }
}

/**
 * Validates a value against a list of rules written as `name` or `name:param1,param2`, either as
 * one string separated by `|` (`'required|min_length:3'`) or as an array. When the value is empty
 * only `required` is checked; the other rules apply once there is something to check.
 * @param {unknown} value Value to validate.
 * @param {string | string[]} ruleset Rules to apply.
 * @param {ValidateOptions} [options] Extra rules.
 * @returns {ValidationResult} Whether the value is valid and which rules failed.
 * @throws {Error} When a rule does not exist or is missing parameters.
 */
export function validate(
  value: unknown,
  ruleset: string | string[],
  options: ValidateOptions = {},
): ValidationResult {
  const available = { ...rules, ...options.rules }
  const declarations = (Array.isArray(ruleset) ? ruleset : ruleset.split('|'))
    .map((declaration) => declaration.trim())
    .filter(Boolean)
    .map(parseRule)

  for (const { rule, params } of declarations) {
    if (!available[rule]) {
      throw new Error(`Unknown validation rule "${rule}".`)
    }
    const expected = PARAM_COUNT[rule] ?? 0
    if (params.length < expected) {
      throw new Error(`Validation rule "${rule}" needs ${expected} parameter(s).`)
    }
  }

  const empty = isEmpty(value)
  const errors = declarations.filter(({ rule, params }) => {
    if (empty && rule !== 'required') return false
    return !(available[rule] as ValidationRule)(value, params)
  })
  return { valid: errors.length === 0, errors }
}
