import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { keepNewerGroups, withNewerGroups } from '../src/parts/KeepNewerGroups/KeepNewerGroups.ts'

const newerGroups = [{ id: 'index', items: [{ file: 'a.txt' }], label: 'Staged Changes' }]
const olderGroups = [{ id: 'working-tree', items: [{ file: 'a.txt' }], label: 'Changes' }]

test('keepNewerGroups - applies groups from a newer request', (): void => {
  const current = { ...createDefaultState(), allGroups: olderGroups, groupsRequestId: 1 }
  const changes = { allGroups: newerGroups, groupsRequestId: 2 }
  expect(keepNewerGroups(current, changes)).toBe(changes)
})

test('keepNewerGroups - drops groups from an older request and keeps other changes', (): void => {
  const current = { ...createDefaultState(), allGroups: newerGroups, groupsRequestId: 2 }
  const changes = { allGroups: olderGroups, badgeCount: 1, groupsRequestId: 1, inputPlaceholder: 'Message', items: [], visibleItems: [] }
  expect(keepNewerGroups(current, changes)).toStrictEqual({ inputPlaceholder: 'Message' })
})

test('keepNewerGroups - keeps changes without groups', (): void => {
  const current = { ...createDefaultState(), groupsRequestId: 2 }
  const changes = { inputValue: 'abc' }
  expect(keepNewerGroups(current, changes)).toBe(changes)
})

test('withNewerGroups - keeps current groups when a load finishes after a newer request', (): void => {
  const current = { ...createDefaultState(), allGroups: newerGroups, badgeCount: 1, groupsRequestId: 3 }
  const loaded = { ...createDefaultState(), allGroups: olderGroups, badgeCount: 2, groupsRequestId: 2, loading: false }
  expect(withNewerGroups(current, loaded)).toStrictEqual({ ...loaded, allGroups: newerGroups, badgeCount: 1, groupsRequestId: 3 })
})

test('withNewerGroups - uses loaded groups from a newer request', (): void => {
  const current = { ...createDefaultState(), allGroups: olderGroups, groupsRequestId: 1 }
  const loaded = { ...createDefaultState(), allGroups: newerGroups, groupsRequestId: 2 }
  expect(withNewerGroups(current, loaded)).toBe(loaded)
})
