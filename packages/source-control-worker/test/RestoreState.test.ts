import { expect, test } from '@jest/globals'
import { restoreState, restoreViewMode } from '../src/parts/RestoreState/RestoreState.ts'

test('restoreState - valid savedState with inputValue', (): void => {
  const savedState = {
    inputValue: 'test input',
  }
  const result = restoreState(savedState)
  expect(result).toStrictEqual({
    history: [],
    inputValue: 'test input',
  })
})

test('restoreState - null savedState', (): void => {
  const result = restoreState(null)
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - undefined savedState', (): void => {
  const result = restoreState(undefined)
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - savedState is not an object', (): void => {
  const result = restoreState('not an object')
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - savedState without inputValue property', (): void => {
  const savedState = {
    root: '/test',
  }
  const result = restoreState(savedState)
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - savedState with inputValue that is not a string', (): void => {
  const savedState = {
    inputValue: 123,
  }
  const result = restoreState(savedState)
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - empty object', (): void => {
  const result = restoreState({})
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - savedState with empty string inputValue', (): void => {
  const savedState = {
    inputValue: '',
  }
  const result = restoreState(savedState)
  expect(result).toStrictEqual({
    history: [],
    inputValue: '',
  })
})

test('restoreState - restores and limits history', (): void => {
  const history = Array.from({ length: 101 }, (_, index) => String(index))
  const result = restoreState({ history }, ['fallback'])
  expect(result.history).toStrictEqual(history.slice(1))
})

test('restoreState - preserves the current history when saved state has no history', (): void => {
  const result = restoreState({}, ['fallback'])
  expect(result.history).toStrictEqual(['fallback'])
})

test('restoreState - restores the default input value', (): void => {
  const result = restoreState({ defaultInputValue: 'default message', inputValue: 'default message' })
  expect(result).toStrictEqual({
    defaultInputValue: 'default message',
    history: [],
    inputValue: 'default message',
  })
})

test('restoreState - ignores a default input value that is not a string', (): void => {
  const result = restoreState({ defaultInputValue: 1, inputValue: 'message' })
  expect(result).toStrictEqual({
    history: [],
    inputValue: 'message',
  })
})

test('restoreState - discards invalid history', (): void => {
  expect(restoreState({ history: ['a', 1] }, ['fallback']).history).toStrictEqual([])
  expect(restoreState({ history: 'a' }, ['fallback']).history).toStrictEqual([])
})

test('restoreViewMode - restores a valid tree view mode', (): void => {
  expect(restoreViewMode({ viewMode: 2 }, 1)).toBe(2)
})

test('restoreViewMode - restores a valid list view mode', (): void => {
  expect(restoreViewMode({ viewMode: 1 }, 2)).toBe(1)
})

test('restoreViewMode - falls back when viewMode is missing', (): void => {
  expect(restoreViewMode({ inputValue: 'test' }, 2)).toBe(2)
})

test('restoreViewMode - falls back for an invalid viewMode', (): void => {
  expect(restoreViewMode({ viewMode: 99 }, 1)).toBe(1)
  expect(restoreViewMode({ viewMode: '2' }, 1)).toBe(1)
  expect(restoreViewMode({ viewMode: null }, 1)).toBe(1)
})

test('restoreViewMode - falls back for null, undefined and non-object saved state', (): void => {
  expect(restoreViewMode(null, 2)).toBe(2)
  expect(restoreViewMode(undefined, 2)).toBe(2)
  expect(restoreViewMode('not an object', 2)).toBe(2)
})
