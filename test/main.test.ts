import {expect, expectTypeOf, test} from 'bun:test'

import tinyhand from '../src/main.ts'

const nameKeys = ['name', 'displayName'] as const
test('normalizes both forms of a wrapped input to the options type', () => {
  type Options = {
    age?: number
    name: string
  }
  const normalize = (input: tinyhand.Wrap<'name', Options>) => tinyhand('name', input)
  const expanded = {
    age: 36,
    name: 'Ada',
  }
  expectTypeOf(normalize).returns.toEqualTypeOf<Options>()
  expect(normalize('Ada')).toEqual({name: 'Ada'})
  expect(normalize(expanded)).toBe(expanded)
})
test('preserves shorthand alternatives that do not fit the expanded type', () => {
  const results = [42, {name: 'Ada'}].map(input => tinyhand('name', input))
  expectTypeOf(results).items.toEqualTypeOf<{name: number} | {name: string}>()
  expect(results.map(result => result.name)).toEqual([42, 'Ada'])
})
test('creates an own property even for nullish values', () => {
  for (const value of [null, undefined]) {
    expect(tinyhand('value', value)).toStrictEqual({value})
  }
})
test('does not mistake a primitive string for an options object', () => {
  const result = tinyhand('length', 'Ada')
  expectTypeOf(result).toEqualTypeOf<{length: string}>()
  expect(result).toEqual({length: 'Ada'})
})
test('ignores inherited properties and sparse array holes', () => {
  const input = Object.create({name: 'inherited'}) as object
  expect(tinyhand('name', input).name).toBe(input)
  const sparse: Array<string> = []
  sparse.length = 1
  expect(tinyhand(0, sparse)).toStrictEqual({0: sparse})
})
test('checks literal keys without reading their values', () => {
  const nested = {a: {b: true}}
  expect(tinyhand('a.b', nested)['a.b']).toBe(nested)
  const expanded = {
    get 'a.b'() {
      throw new Error('Unexpected getter call')
    },
  }
  expect(tinyhand('a.b', expanded)).toBe(expanded)
})
test('recognizes symbol properties on functions even when the value is undefined', () => {
  const key = Symbol('key')
  const input = Object.assign(() => 1, {[key]: undefined})
  expect(tinyhand(key, input)).toBe(input)
})
test('a single key chosen from a union only creates one property', () => {
  const results = nameKeys.map(key => tinyhand(key, 'Ada'))
  expectTypeOf(results).items.toEqualTypeOf<{displayName: string} | {name: string}>()
  expect(results).toEqual([{name: 'Ada'}, {displayName: 'Ada'}])
})
test('wraps the whole input under every key unless all keys are present', () => {
  const partial = {name: 'Ada'}
  const result = tinyhand(nameKeys, partial)
  expectTypeOf(result).toEqualTypeOf<Record<'displayName' | 'name', typeof partial>>()
  expect(result.name).toBe(partial)
  expect(result.displayName).toBe(partial)
  const expanded = {
    displayName: 'Ada Lovelace',
    name: 'Ada',
  }
  expect(tinyhand(nameKeys, expanded)).toBe(expanded)
})
test('returns an empty object for no keys, even for an object input', () => {
  expect(tinyhand([], {name: 'Ada'})).toStrictEqual({})
})
test('returns the result of a custom transformer', () => {
  const result = tinyhand(name => ({initial: name.at(0)}), 'Ada')
  expectTypeOf(result).toEqualTypeOf<{initial: string | undefined}>()
  expect(result).toEqual({initial: 'A'})
})
