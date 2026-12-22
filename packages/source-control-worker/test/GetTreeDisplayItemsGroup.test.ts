import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import type { Group } from '../src/parts/Group/Group.ts'
import { getTreeDisplayItemsGroup } from '../src/parts/GetTreeDisplayItemsGroup/GetTreeDisplayItemsGroup.ts'

test('getTreeDisplayItemsGroup - throws when items are missing', () => {
  const group = { id: 'changes', label: 'Changes' } as unknown as Group
  expect(() => getTreeDisplayItemsGroup(group, {}, [])).toThrow(new Error('Source control group is missing an items property'))
})

test('getTreeDisplayItemsGroup - collapsed by default', () => {
  const group: Group = { id: 'changes', items: [{ file: 'a.txt', icon: '', strikeThrough: false }], label: 'Changes' }
  const result = getTreeDisplayItemsGroup(group, {}, [])
  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual(expect.objectContaining({ badgeCount: 1, icon: 'ChevronRight', type: DirentType.Directory }))
})

test('getTreeDisplayItemsGroup - empty expanded group has no header', () => {
  const group: Group = { id: 'changes', items: [], label: 'Changes' }
  expect(getTreeDisplayItemsGroup(group, { changes: true }, [])).toStrictEqual([])
})
