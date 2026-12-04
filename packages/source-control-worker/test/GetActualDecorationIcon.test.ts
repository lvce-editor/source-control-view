import { expect, test } from '@jest/globals'
import { getActualDecorationIcon } from '../src/parts/GetActualDecorationIcon/GetActualDecorationIcon.ts'

test('getActualDecorationIcon - string icon', () => {
  const iconDefinitions: readonly string[] = ['icon1', 'icon2', 'icon3']
  const icon = 'custom-icon'
  const actual = getActualDecorationIcon(iconDefinitions, icon)
  expect(actual).toBe('custom-icon')
})

test.each([
  { expected: 'icon2', icon2: 1, name: 'getActualDecorationIcon - number icon with valid index' },
  { expected: 'icon1', icon2: 0, name: 'getActualDecorationIcon - number icon with index 0' },
  { expected: 'icon3', icon2: 2, name: 'getActualDecorationIcon - number icon with last index' },
  { expected: 'not-available', icon2: 5, name: 'getActualDecorationIcon - number icon with out of bounds index' },
] as const)('$name', ({ expected, icon2 }) => {
  const iconDefinitions: readonly string[] = ['icon1', 'icon2', 'icon3']
  const icon = icon2
  const actual = getActualDecorationIcon(iconDefinitions, icon)
  expect(actual).toBe(expected)
})

test('getActualDecorationIcon - number icon with negative index', () => {
  const iconDefinitions: readonly string[] = ['icon1', 'icon2', 'icon3']
  const icon = -1
  const actual = getActualDecorationIcon(iconDefinitions, icon)
  expect(actual).toBe('not-available')
})

test('getActualDecorationIcon - number icon with empty array', () => {
  const iconDefinitions: readonly string[] = []
  const icon = 0
  const actual = getActualDecorationIcon(iconDefinitions, icon)
  expect(actual).toBe('not-available')
})

test('getActualDecorationIcon - number icon with undefined value at index', () => {
  const iconDefinitions: readonly (string | undefined)[] = ['icon1', undefined, 'icon3']
  const icon = 1
  const actual = getActualDecorationIcon(iconDefinitions, icon)
  expect(actual).toBe('not-available')
})
