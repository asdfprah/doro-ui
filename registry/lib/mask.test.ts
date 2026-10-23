import { describe, expect, it } from 'vitest'
import { caretPosition, numberMask, patternMask } from './mask'

const rut = patternMask('##.###.###-V', {
  tokens: {
    V: {
      pattern: /[\dkK]/,
      /**
       * Writes the verifier in upper case.
       * @param {string} char Accepted character.
       * @returns {string} Upper-case character.
       */
      transform: (char) => char.toUpperCase(),
    },
  },
  reverse: true,
})

describe('patternMask', () => {
  it('formats as the user types without trailing separators', () => {
    const date = patternMask('##/##/####')
    expect(['1', '12', '123', '12345', '12345678'].map((raw) => date.format(raw))).toEqual([
      '1',
      '12',
      '12/3',
      '12/34/5',
      '12/34/5678',
    ])
    expect(date.format('')).toBe('')
  })

  it('extracts the raw characters from formatted or pasted text', () => {
    const date = patternMask('##/##/####')
    expect(date.extract('12/34/5678')).toBe('12345678')
    expect(date.extract('12-34 abc 5')).toBe('12345')
  })

  it('rejects characters that do not fit their position and extra characters', () => {
    const plate = patternMask('AA-##')
    expect(plate.format('AB12')).toBe('AB-12')
    expect(plate.format('A112')).toBeNull()
    expect(plate.format('AB123')).toBeNull()
  })

  it('keeps literal prefixes out of the raw value', () => {
    const phone = patternMask('+56 9 #### ####')
    expect(phone.format('12345678')).toBe('+56 9 1234 5678')
    expect(phone.extract('+56 9 1234 5678')).toBe('12345678')
  })

  it('uses the shortest pattern that fits', () => {
    const phone = patternMask(['#### ####', '# #### ####'])
    expect(phone.format('12345678')).toBe('1234 5678')
    expect(phone.format('912345678')).toBe('9 1234 5678')
    expect(phone.format('9123456789')).toBeNull()
  })

  it('fills reversed patterns from the end and restricts the last position', () => {
    expect(rut.format('1')).toBe('1')
    expect(rut.format('12')).toBe('1-2')
    expect(rut.format('1234567k')).toBe('1.234.567-K')
    expect(rut.format('123456785')).toBe('12.345.678-5')
    expect(rut.format('12K')).toBe('12-K')
    expect(rut.format('1K2')).toBeNull()
    expect(rut.extract('12.345.678-K')).toBe('12345678K')
  })

  it('treats characters after a backslash as literals', () => {
    expect(patternMask('\\#####').format('123')).toBe('#123')
  })
})

describe('numberMask', () => {
  const clp = numberMask({ prefix: '$' })
  const decimal = numberMask({ decimals: 2, negative: true, suffix: ' kg' })

  it('groups thousands and adds the prefix or suffix', () => {
    expect(clp.format('1234567')).toBe('$1.234.567')
    expect(clp.format('0005')).toBe('$5')
    expect(decimal.format('-1234.5')).toBe('-1.234,5 kg')
    expect(clp.format('')).toBe('')
  })

  it('extracts the raw number with a dot as decimal separator', () => {
    expect(clp.extract('$1.234.567')).toBe('1234567')
    expect(decimal.extract('-1.234,56 kg')).toBe('-1234.56')
    expect(decimal.extract('12,3,4')).toBe('12.34')
  })

  it('rejects extra decimals, decimals when none are allowed and unexpected signs', () => {
    expect(decimal.format('1.234')).toBeNull()
    expect(clp.format('1.5')).toBeNull()
    expect(clp.format('-5')).toBeNull()
    expect(clp.extract('-5')).toBe('5')
  })

  it('keeps a lone minus sign and a trailing decimal separator while typing', () => {
    expect(decimal.format('-')).toBe('-')
    expect(decimal.format('12.')).toBe('12, kg')
  })
})

describe('caretPosition', () => {
  it('places the caret after the same number of raw characters', () => {
    const date = patternMask('##/##/####')
    expect(caretPosition(date, '12/34/5', 3)).toBe(4)
    expect(caretPosition(date, '12/34/5', 2)).toBe(2)
    expect(caretPosition(date, '12/34/5', 0)).toBe(0)
    expect(caretPosition(numberMask({ prefix: '$' }), '$1.234', 2)).toBe(4)
  })
})
