import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { openChanges } from '../src/parts/OpenChanges/OpenChanges.ts'

test('openChanges - ignores an unknown uri', async (): Promise<void> => {
  const state = { ...createDefaultState(), root: '/workspace' }
  expect(await openChanges(state, '/workspace/missing.txt')).toBe(state)
})
