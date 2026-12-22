import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import type { DisplayItem } from '../src/parts/DisplayItem/DisplayItem.ts'
import type { GroupItem } from '../src/parts/Group/Group.ts'
import { getDirectoryKey } from '../src/parts/GetDisplayItemsGroup/GetDisplayItemsGroup.ts'
import { getTreeDisplayItems } from '../src/parts/GetTreeDisplayItems/GetTreeDisplayItems.ts'

const baseItem = {} as DisplayItem

const createItem = (file: string): GroupItem => ({ file, icon: '', strikeThrough: false })

const getRows = (files: readonly string[], expandedGroups: Readonly<Record<string, boolean>> = {}): readonly string[] => {
  const items = files.map(createItem)
  return getTreeDisplayItems(items, 'changes', expandedGroups, [], baseItem).map((item) => `${item.depth}:${item.label}`)
}

test('getTreeDisplayItems - lists folders before files in the same directory', () => {
  const rows = getRows(['build/package.json', 'build/src/index.ts', 'build/tsconfig.json'])
  expect(rows).toStrictEqual(['0:build', '1:src', '2:index.ts', '1:package.json', '1:tsconfig.json'])
})

test('getTreeDisplayItems - orders nested folders before files at each level', () => {
  const rows = getRows(['src/a.ts', 'src/sub/b.ts', 'src/Zeta/c.ts'])
  // Within src: folders (sub, Zeta) before files (a.ts)
  expect(rows).toStrictEqual(['0:src', '1:sub', '2:b.ts', '1:Zeta', '2:c.ts', '1:a.ts'])
})

test('getTreeDisplayItems - root-level files sort after root-level folders', () => {
  const rows = getRows(['README.md', 'src/index.ts', 'prepare.mjs'])
  expect(rows).toStrictEqual(['0:src', '1:index.ts', '0:prepare.mjs', '0:README.md'])
})

test('getTreeDisplayItems - collapsed directories hide their descendants', () => {
  const rows = getRows(['build/package.json', 'build/src/index.ts'], { [getDirectoryKey('changes', 'build/src')]: false })
  expect(rows).toStrictEqual(['0:build', '1:src', '1:package.json'])
})

test('getTreeDisplayItems - collapsed directory row uses the collapsed type', () => {
  const items = [createItem('build/src/index.ts')]
  const result = getTreeDisplayItems(items, 'changes', { [getDirectoryKey('changes', 'build')]: false }, [], baseItem)
  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual(expect.objectContaining({ icon: 'ChevronRight', label: 'build', type: DirentType.Directory }))
})

test('getTreeDisplayItems - absolute paths keep folders before files', () => {
  const rows = getRows(['/build/package.json', '/build/src/index.ts'])
  expect(rows).toStrictEqual(['0:build', '1:src', '2:index.ts', '1:package.json'])
})
