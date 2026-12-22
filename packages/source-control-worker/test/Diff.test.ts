import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { diff } from '../src/parts/Diff/Diff.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'

test('diff - equal states', () => {
  const state = createDefaultState()
  expect(diff(state, state)).toStrictEqual([])
})

test('diff - changed input value', () => {
  const oldState = createDefaultState()
  const newState = { ...oldState, inputValue: 'changed' }
  expect(diff(oldState, newState)).toContain(DiffType.RenderValue)
})
