import { expect, test } from '@jest/globals'
import { DirentType, MenuEntryId } from '@lvce-editor/constants'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { DisplayItem } from '../src/parts/DisplayItem/DisplayItem.ts'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as MenuWorker from '../src/parts/MenuWorker/MenuWorker.ts'
import { showContextMenu } from '../src/parts/ShowContextMenu/ShowContextMenu.ts'

const createItem = (file: string): DisplayItem => ({
  badgeCount: 0,
  decorationIcon: '',
  decorationIconTitle: '',
  decorationStrikeThrough: false,
  detail: '',
  file,
  groupId: 'changes',
  icon: '',
  label: file || 'Changes',
  posInSet: 1,
  setSize: 2,
  type: file ? DirentType.File : DirentType.DirectoryExpanded,
})

const createState = (): SourceControlState => ({
  ...createDefaultState(),
  deltaY: 5,
  headerHeight: 40,
  id: 7,
  itemHeight: 20,
  items: [createItem(''), createItem('src/index.ts')],
  root: '/workspace',
  x: 10,
  y: 100,
})

test('showContextMenu - ignores a missing item', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Menu.show2': async (): Promise<void> => {},
  })
  MenuWorker.set(mockRpc)
  const state = createState()
  expect(await showContextMenu(state, 5)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('showContextMenu - computes the position from the item index', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Menu.show2': async (): Promise<void> => {},
  })
  MenuWorker.set(mockRpc)
  const state = createState()
  expect(await showContextMenu(state, 1)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['Menu.show2', 7, MenuEntryId.SourceControl, 10, 155, { index: 1, menuId: MenuEntryId.SourceControl, uri: '/workspace/src/index.ts' }],
  ])
})

test('showContextMenu - uses the given position and an empty uri for group rows', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Menu.show2': async (): Promise<void> => {},
  })
  MenuWorker.set(mockRpc)
  await showContextMenu(createState(), 0, 30, 40)
  expect(mockRpc.invocations).toStrictEqual([
    ['Menu.show2', 7, MenuEntryId.SourceControl, 30, 40, { index: 0, menuId: MenuEntryId.SourceControl, uri: '' }],
  ])
})
