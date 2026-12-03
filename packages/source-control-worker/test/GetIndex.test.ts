import { expect, test } from '@jest/globals'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getIndex } from '../src/parts/GetIndex/GetIndex.ts'

test.each([
  { expected: 0, name: 'first item', y: 150 },
  { expected: 1, name: 'second item', y: 180 },
  { expected: -4, name: 'pointer above the view', y: 50 },
])('getIndex - $name', ({ expected, y }: Readonly<{ expected: number; name: string; y: number }>) => {
  const state: SourceControlState = {
    ...createDefaultState(),
    headerHeight: 50,
    itemHeight: 30,
    y: 100,
  }
  expect(getIndex(state, 0, y)).toBe(expected)
})

test('getIndex - different header height', () => {
  const state: SourceControlState = {
    ...createDefaultState(),
    headerHeight: 100,
    itemHeight: 30,
    y: 100,
  }
  const eventX = 0
  const eventY = 250
  const result = getIndex(state, eventX, eventY)
  expect(result).toBe(1)
})

test('getIndex - scrolled', () => {
  const state: SourceControlState = {
    ...createDefaultState(),
    deltaY: 60,
    headerHeight: 50,
    itemHeight: 30,
    y: 100,
  }
  const result = getIndex(state, 0, 150)
  expect(result).toBe(2)
})

test('getIndex - fractionally scrolled into next item', () => {
  const state: SourceControlState = {
    ...createDefaultState(),
    deltaY: 50,
    headerHeight: 50,
    itemHeight: 30,
    y: 100,
  }
  const result = getIndex(state, 0, 160)
  expect(result).toBe(2)
})
