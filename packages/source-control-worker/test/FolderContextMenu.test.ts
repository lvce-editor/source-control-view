import { expect, test } from '@jest/globals'
import { DirentType, MenuEntryId, PlatformType, ViewMode } from '@lvce-editor/constants'
import { ExtensionManagementWorker, IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { Group } from '../src/parts/Group/Group.ts'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { executeMenuAction } from '../src/parts/ExecuteMenuAction/ExecuteMenuAction.ts'
import { getDisplayItems } from '../src/parts/GetDisplayItems/GetDisplayItems.ts'
import { getMenuEntries2 } from '../src/parts/GetMenuEntries2/GetMenuEntries2.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

const group = {
  id: 'working-tree',
  items: [
    { file: 'sample/src/index.ts', icon: '', iconTitle: '', strikeThrough: false },
    { file: 'sample/extension.json', icon: '', iconTitle: '', strikeThrough: false },
  ],
  label: 'Changes',
} as unknown as Group

const createTreeState = async (actionsCache: Readonly<Record<string, unknown>>): Promise<SourceControlState> => {
  // Expanded group and folder: rows are [group, sample folder, src folder, index.ts, extension.json].
  const items = await getDisplayItems(
    [group],
    { 'working-tree': true, 'working-tree\u{0000}sample': true, 'working-tree\u{0000}sample/src': true },
    [],
    ViewMode.Tree,
  )
  return {
    ...createDefaultState(),
    actionsCache,
    applicationId: 'preview',
    items,
    platform: PlatformType.Web,
    viewMode: ViewMode.Tree,
  } as unknown as SourceControlState
}

const findIndex = (state: SourceControlState, predicate: (item: SourceControlState['items'][number]) => boolean): number => {
  const { items } = state
  const index = items.findIndex(predicate)
  expect(index).toBeGreaterThan(-1)
  return index
}

const menuProps = (index: number, uri = ''): { readonly index: number; readonly menuId: typeof MenuEntryId.SourceControl; readonly uri: string } => ({
  index,
  menuId: MenuEntryId.SourceControl,
  uri,
})

test('tree folder row gets no file-only entries', async () => {
  const state = await createTreeState({})
  const folderIndex = findIndex(state, (item) => item.type === DirentType.DirectoryExpanded && item.directory === 'sample')
  expect(getMenuEntries2(state, menuProps(folderIndex)).map((entry) => entry.id)).toStrictEqual([])
})

test('tree file row keeps its file-only entries', async () => {
  const state = await createTreeState({})
  const fileIndex = findIndex(state, (item) => item.type === DirentType.File && item.file === 'sample/extension.json')
  expect(getMenuEntries2(state, menuProps(fileIndex, '/w/sample/extension.json')).map((entry) => entry.id)).toStrictEqual([
    'openChanges',
    'openFile',
    'openFileHead',
    'revealInExplorerView',
  ])
})

test('tree folder contributions receive the folder path, not an empty string', async () => {
  const state = await createTreeState({ 'working-tree-directory': [{ command: 'sample.stageFolder', icon: '', label: 'Stage Changes' }] })
  const folderIndex = findIndex(state, (item) => item.type === DirentType.DirectoryExpanded && item.directory === 'sample/src')
  const entries = getMenuEntries2(state, menuProps(folderIndex))
  expect(entries).toStrictEqual([
    {
      args: ['sample/src', 'working-tree', 'sample.stageFolder'],
      command: 'Source Control.executeMenuAction',
      flags: 0,
      id: 'sample.stageFolder',
      label: 'Stage Changes',
    },
  ])
})

test('file contributions do not leak onto folder rows', async () => {
  const state = await createTreeState({ 'working-tree-item': [{ command: 'sample.stageFile', icon: '', label: 'Stage' }] })
  const folderIndex = findIndex(state, (item) => item.type === DirentType.DirectoryExpanded && item.directory === 'sample')
  expect(getMenuEntries2(state, menuProps(folderIndex)).map((entry) => entry.id)).toStrictEqual([])
})

test('group header contributions still use an empty path', async () => {
  const state = await createTreeState({ 'working-tree': [{ command: 'sample.stageAll', icon: '', label: 'Stage All' }] })
  const groupIndex = findIndex(state, (item) => item.type === DirentType.DirectoryExpanded && !item.directory)
  expect(getMenuEntries2(state, menuProps(groupIndex)).map((entry) => entry.args)).toStrictEqual([['', 'working-tree', 'sample.stageAll']])
})

test('folder menu action executes with the folder path when the folder context contributes it', async () => {
  using rpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting({ 'Extensions.invokeForApplication': async (): Promise<void> => {} }))
  using _icons = IconThemeWorker.registerMockRpc({ 'IconTheme.getIcons': async (): Promise<readonly string[]> => [] })
  const state = await createTreeState({ 'working-tree-directory': [{ command: 'sample.stageFolder', icon: '', label: 'Stage Changes' }] })
  await executeMenuAction(state, 'sample/src', 'working-tree', 'sample.stageFolder')
  expect(rpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', 'preview', 'Extensions.activateByEvent', 'onCommand:sample.stageFolder'],
    ['Extensions.invokeForApplication', 'preview', 'Extensions.executeCommand', 'sample.stageFolder', 'sample/src'],
  ])
})

test('folder menu action is ignored when only the file context contributes the command', async () => {
  const state = await createTreeState({ 'working-tree-item': [{ command: 'sample.stageFile', icon: '', label: 'Stage' }] })
  expect(await executeMenuAction(state, 'sample/src', 'working-tree', 'sample.stageFile')).toBe(state)
})
