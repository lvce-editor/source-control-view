import { beforeEach, expect, test } from '@jest/globals'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as SourceControlStates from '../src/parts/SourceControlStates/SourceControlStates.ts'

beforeEach(() => {
  SourceControlStates.clear()
})

test('wrapCommand keeps groups from a newer command when an older command finishes later', async (): Promise<void> => {
  const state = { ...createDefaultState(), id: 1 }
  SourceControlStates.set(1, state, state)
  const olderResult = Promise.withResolvers<SourceControlState>()
  const slowRefresh = SourceControlStates.wrapCommand(async () => olderResult.promise)
  const stage = SourceControlStates.wrapCommand(async (current: SourceControlState) => ({
    ...current,
    allGroups: [{ id: 'index', items: [{ file: 'a.txt' }], label: 'Staged Changes' }],
    groupsRequestId: 2,
  }))

  const pendingRefresh = slowRefresh(1)
  await stage(1)
  olderResult.resolve({
    ...state,
    allGroups: [{ id: 'working-tree', items: [{ file: 'a.txt' }], label: 'Changes' }],
    groupsRequestId: 1,
    inputPlaceholder: 'Message (Enter) to commit on "main"',
  })
  await pendingRefresh

  const { newState } = SourceControlStates.get(1)
  expect(newState.allGroups).toStrictEqual([{ id: 'index', items: [{ file: 'a.txt' }], label: 'Staged Changes' }])
  expect(newState.groupsRequestId).toBe(2)
  expect(newState.inputPlaceholder).toBe('Message (Enter) to commit on "main"')
})
