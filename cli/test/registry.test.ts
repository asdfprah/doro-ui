import { describe, expect, it } from 'vitest'
import { getItem, isTestFile, resolveItems, type Registry } from '../src/registry.ts'
import { makeItem } from './helpers.ts'

const registry: Registry = {
  init: [],
  items: [
    makeItem({ name: 'cn', type: 'lib' }),
    makeItem({ name: 'button', registryDependencies: ['cn'] }),
    makeItem({ name: 'chip', registryDependencies: ['cn'] }),
    makeItem({ name: 'select', registryDependencies: ['chip', 'button', 'cn'] }),
  ],
}

describe('resolveItems', () => {
  it('places dependencies before the items that need them, once each', () => {
    const names = resolveItems(registry, ['select', 'button']).map((item) => item.name)
    expect(names).toEqual(['cn', 'chip', 'button', 'select'])
  })

  it('fails on unknown items', () => {
    expect(() => resolveItems(registry, ['missing'])).toThrow('Unknown item "missing"')
  })

  it('fails on circular dependencies', () => {
    const circular: Registry = {
      init: [],
      items: [
        makeItem({ name: 'a', registryDependencies: ['b'] }),
        makeItem({ name: 'b', registryDependencies: ['a'] }),
      ],
    }
    expect(() => resolveItems(circular, ['a'])).toThrow('Circular dependency: a -> b -> a')
  })
})

describe('getItem', () => {
  it('returns the item with that name', () => {
    expect(getItem(registry, 'chip').name).toBe('chip')
  })
})

describe('isTestFile', () => {
  it('detects test files', () => {
    expect(isTestFile('components/Button/Button.test.ts')).toBe(true)
    expect(isTestFile('components/Button/Button.vue')).toBe(false)
  })
})
