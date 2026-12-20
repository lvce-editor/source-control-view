import { expect, test } from '@jest/globals'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getClickedIndex } from '../src/parts/GetClickedIndex/GetClickedIndex.ts'

const state: SourceControlState = {
  ...createDefaultState(),
  headerHeight: 50,
  itemHeight: 30,
  y: 100,
}

test('getClickedIndex - uses the clicked row data-index instead of the pointer position', () => {
  // The pointer position maps to row 1, but the click target is row 4.
  expect(getClickedIndex(state, 0, 180, '4')).toBe(4)
})

test('getClickedIndex - data-index 0 is a valid row', () => {
  expect(getClickedIndex(state, 0, 180, '0')).toBe(0)
})

test.each([
  { dataIndex: undefined, name: 'missing' },
  { dataIndex: '', name: 'empty' },
  { dataIndex: 'abc', name: 'not a number' },
  { dataIndex: '-1', name: 'negative' },
  { dataIndex: '1.5', name: 'fractional' },
])(
  'getClickedIndex - falls back to the pointer position when data-index is $name',
  ({ dataIndex }: Readonly<{ dataIndex: string | undefined; name: string }>) => {
    expect(getClickedIndex(state, 0, 180, dataIndex)).toBe(1)
  },
)
