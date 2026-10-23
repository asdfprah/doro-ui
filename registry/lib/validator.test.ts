import { describe, expect, it } from 'vitest'
import { isEmpty, rules, validate } from './validator'

/**
 * Runs a single built-in rule.
 * @param {string} rule Rule name.
 * @param {unknown} value Value to check.
 * @param {string[]} [params] Rule parameters.
 * @returns {boolean} Whether the rule passes.
 */
function check(rule: string, value: unknown, params: string[] = []): boolean {
  return (rules[rule] as (value: unknown, params: string[]) => boolean)(value, params)
}

describe('validate', () => {
  it('accepts rules as a pipe-separated string or as an array', () => {
    expect(validate('ab', 'required|min_length:3')).toEqual({
      valid: false,
      errors: [{ rule: 'min_length', params: ['3'] }],
    })
    expect(validate('abc', ['required', 'min_length:3'])).toEqual({ valid: true, errors: [] })
  })

  it('only checks required when the value is empty', () => {
    expect(validate('', 'required|email').errors).toEqual([{ rule: 'required', params: [] }])
    expect(validate('', 'email|min_length:3')).toEqual({ valid: true, errors: [] })
    expect(validate(null, 'nullable|integer').valid).toBe(true)
  })

  it('passes every parameter, including the second one of between_value', () => {
    expect(validate('7', 'between_value:1,5').errors).toEqual([
      { rule: 'between_value', params: ['1', '5'] },
    ])
    expect(validate('3', 'between_value:1,5').valid).toBe(true)
  })

  it('reports unknown rules and missing parameters', () => {
    expect(() => validate('a', 'unknown_rule')).toThrow('Unknown validation rule "unknown_rule".')
    expect(() => validate('a', 'min_length')).toThrow('"min_length" needs 1 parameter(s).')
  })

  it('accepts custom rules', () => {
    /**
     * Passes for even numbers.
     * @param {unknown} value Value to check.
     * @returns {boolean} True when the value is even.
     */
    const even = (value: unknown): boolean => Number(value) % 2 === 0
    expect(validate('3', 'even', { rules: { even } }).errors).toEqual([
      { rule: 'even', params: [] },
    ])
    expect(validate('4', 'required|even', { rules: { even } }).valid).toBe(true)
  })
})

describe('isEmpty', () => {
  it('treats null, undefined, blank strings and empty arrays as empty', () => {
    expect([null, undefined, '', '  ', []].every(isEmpty)).toBe(true)
    expect([0, false, 'a', ['a']].some(isEmpty)).toBe(false)
  })
})

describe('built-in rules', () => {
  it('validates strings', () => {
    expect(check('email', 'ana@doro.cl')).toBe(true)
    expect(check('email', 'ana@doro')).toBe(false)
    expect(check('alpha', 'Ñandú')).toBe(true)
    expect(check('alpha', 'abc1')).toBe(false)
    expect(check('alpha_dash', 'año_nuevo-2')).toBe(false)
    expect(check('alpha_dash', 'año_nuevo')).toBe(true)
    expect(check('alpha_numeric', 'Año2026')).toBe(true)
    expect(check('min_length', 'ñu', ['2'])).toBe(true)
    expect(check('max_length', ['a', 'b', 'c'], ['2'])).toBe(false)
  })

  it('validates numbers given as numbers or numeric strings', () => {
    expect(check('is_number', '12.5')).toBe(true)
    expect(check('is_number', 'abc')).toBe(false)
    expect(check('integer', '42')).toBe(true)
    expect(check('integer', '4.2')).toBe(false)
    expect(check('min_value', '10', ['5'])).toBe(true)
    expect(check('max_value', 10, ['5'])).toBe(false)
    expect(check('min_value', 'abc', ['5'])).toBe(false)
  })

  it('validates booleans and differences', () => {
    expect(['1', 0, true, 'false'].every((value) => check('is_boolean', value))).toBe(true)
    expect(check('is_boolean', 'yes')).toBe(false)
    expect(check('different', 'a', ['b'])).toBe(true)
    expect(check('different', 'a', ['a'])).toBe(false)
  })

  it('validates dates given as Date objects or strings', () => {
    expect(check('is_date', '2026-10-14')).toBe(true)
    expect(check('is_date', 'not a date')).toBe(false)
    expect(check('after_date', '2026-10-15', ['2026-10-14'])).toBe(true)
    expect(check('after_or_equal_date', new Date('2026-10-14'), ['2026-10-14'])).toBe(true)
    expect(check('before_date', '2026-10-13', ['2026-10-14'])).toBe(true)
    expect(check('before_or_equal_date', '2026-10-15', ['2026-10-14'])).toBe(false)
    expect(check('date_equals', '2026-10-14', ['2026-10-14'])).toBe(true)
    expect(check('after_date', 'invalid', ['2026-10-14'])).toBe(false)
  })
})
