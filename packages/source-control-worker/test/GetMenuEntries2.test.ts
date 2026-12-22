import { expect, test } from '@jest/globals'
import { DirentType, MenuEntryId, PlatformType, ViewMode } from '@lvce-editor/constants'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getMenuEntries2 } from '../src/parts/GetMenuEntries2/GetMenuEntries2.ts'

const item = {
  badgeCount: 0,
  decorationIcon: '',
  decorationIconTitle: '',
  decorationStrikeThrough: false,
  detail: '',
  file: 'test.css',
  groupId: 'index',
  icon: '',
  label: 'test.css',
  posInSet: 1,
  setSize: 1,
  type: DirentType.File,
}
const props = { index: 0, menuId: MenuEntryId.SourceControl, uri: '/test/test.css' } as const

test('menu uses contributions for the clicked group and relative file arguments', () => {
  const state = {
    ...createDefaultState(),
    actionsCache: {
      'index-item': [{ command: 'git.unstage', icon: '', label: 'Unstage Changes' }],
      'working-tree-item': [{ command: 'git.stage', icon: '', label: 'Stage Changes' }],
    },
    items: [item],
    platform: PlatformType.Web,
  }
  const entries = getMenuEntries2(state, props)
  expect(entries.map((entry) => entry.id)).toStrictEqual(['openChanges', 'openFile', 'openFileHead', 'revealInExplorerView', 'git.unstage'])
  expect(entries.at(-1)).toStrictEqual({
    args: ['test.css', 'index', 'git.unstage'],
    command: 'Source Control.executeMenuAction',
    flags: 0,
    id: 'git.unstage',
    label: 'Unstage Changes',
  })
})

test('empty space has no file actions', () => {
  expect(getMenuEntries2(createDefaultState(), props)).toStrictEqual([])
})

test('group menu only includes group contributions', () => {
  const state = {
    ...createDefaultState(),
    actionsCache: { index: [{ command: 'git.unstageAll', icon: '', label: 'Unstage All' }] },
    items: [{ ...item, file: '', type: DirentType.DirectoryExpanded }],
  }
  expect(getMenuEntries2(state, props).map((entry) => entry.id)).toStrictEqual(['git.unstageAll'])
})

test('native platform includes containing folder command', () => {
  const state = { ...createDefaultState(), items: [item], platform: PlatformType.Electron }
  expect(getMenuEntries2(state, props).find((entry) => entry.id === 'openContainingFolder')?.command).toBe('Source Control.openContainingFolder')
})

test('more actions menu offers tree view in list mode', () => {
  const entries = getMenuEntries2(createDefaultState(), { menuId: MenuEntryId.SourceControl, subMenu: 'moreActions' })
  expect(entries).toStrictEqual([{ command: 'Source Control.viewAsTree', flags: 0, id: 'viewAsTree', label: 'View As Tree' }])
})

test('more actions menu offers list view in tree mode', () => {
  const state: SourceControlState = { ...createDefaultState(), viewMode: ViewMode.Tree }
  const entries = getMenuEntries2(state, { menuId: MenuEntryId.SourceControl, subMenu: 'moreActions' })
  expect(entries).toStrictEqual([{ command: 'Source Control.viewAsList', flags: 0, id: 'viewAsList', label: 'View As List' }])
})
