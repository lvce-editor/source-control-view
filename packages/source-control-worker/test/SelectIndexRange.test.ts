import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import { ExtensionHost, ExtensionManagementWorker, IconThemeWorker, RendererWorker as ParentRpc } from '@lvce-editor/rpc-registry'
import type { DisplayItem } from '../src/parts/DisplayItem/DisplayItem.ts'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { pruneSelectedItems } from '../src/parts/PruneSelectedItems/PruneSelectedItems.ts'
import { selectIndex } from '../src/parts/SelectIndex/SelectIndex.ts'
import { withApplicationRouting, withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'

const registerMocks = (): void => {
  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'FileSystem.readFile': async (): Promise<string> => '',
    'IconTheme.getIcons': async (): Promise<never[]> => [],
    'Main.openUri': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))
  ParentRpc.registerMockRpc(withRendererApplicationRouting(parentCommandMap))
  IconThemeWorker.registerMockRpc(parentCommandMap)
  ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => '',
  })
}

const createFileItem = (file: string): DisplayItem => ({
  badgeCount: 0,
  decorationIcon: '',
  decorationIconTitle: '',
  decorationStrikeThrough: false,
  detail: '',
  file,
  groupId: 'changes',
  icon: '',
  label: file,
  posInSet: 1,
  setSize: 1,
  type: DirentType.File,
})

const createState = (files: readonly string[]): SourceControlState => {
  const items = files.map(createFileItem)
  return {
    ...createDefaultState(),
    items,
    maxLineY: items.length,
    minLineY: 0,
    root: '/test',
  }
}

const getSelected = (state: SourceControlState): readonly string[] => {
  const { visibleItems } = state
  return visibleItems.filter((item) => item.selected).map((item) => item.file)
}

test('selectIndex - shift click selects range forwards from anchor', async (): Promise<void> => {
  registerMocks()
  const state = createState(['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e.txt'])
  const anchored = await selectIndex(state, 1)
  expect(anchored.anchorItem).toBe('changes\0b.txt')
  const range = await selectIndex(anchored, 3, true)
  expect(range.selectedItems).toEqual(['changes\0b.txt', 'changes\0c.txt', 'changes\0d.txt'])
  expect(range.anchorItem).toBe('changes\0b.txt')
  expect(range.focusedIndex).toBe(3)
  expect(getSelected(range)).toEqual(['b.txt', 'c.txt', 'd.txt'])
})

test('selectIndex - shift click selects range backwards from anchor', async (): Promise<void> => {
  registerMocks()
  const state = createState(['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e.txt'])
  const anchored = await selectIndex(state, 3)
  const range = await selectIndex(anchored, 0, true)
  expect(range.selectedItems).toEqual(['changes\0a.txt', 'changes\0b.txt', 'changes\0c.txt', 'changes\0d.txt'])
  expect(getSelected(range)).toEqual(['a.txt', 'b.txt', 'c.txt', 'd.txt'])
})

test('selectIndex - plain click after shift click resets selection to one item', async (): Promise<void> => {
  registerMocks()
  const state = createState(['a.txt', 'b.txt', 'c.txt'])
  const anchored = await selectIndex(state, 0)
  const range = await selectIndex(anchored, 2, true)
  expect(range.selectedItems).toHaveLength(3)
  const reset = await selectIndex(range, 1)
  expect(reset.selectedItems).toEqual(['changes\0b.txt'])
  expect(reset.anchorItem).toBe('changes\0b.txt')
  expect(getSelected(reset)).toEqual(['b.txt'])
})

test('selectIndex - shift click without anchor behaves like plain click', async (): Promise<void> => {
  registerMocks()
  const state = createState(['a.txt', 'b.txt', 'c.txt'])
  const newState = await selectIndex(state, 2, true)
  expect(newState.selectedItems).toEqual(['changes\0c.txt'])
  expect(newState.anchorItem).toBe('changes\0c.txt')
})

test('pruneSelectedItems - removes keys whose files disappeared', (): void => {
  const items = [createFileItem('a.txt'), createFileItem('c.txt')]
  expect(pruneSelectedItems(['changes\0a.txt', 'changes\0b.txt'], items)).toEqual(['changes\0a.txt'])
})

test('pruneSelectedItems - keeps selection when every file still exists', (): void => {
  const selected = ['changes\0a.txt']
  expect(pruneSelectedItems(selected, [createFileItem('a.txt')])).toBe(selected)
})
