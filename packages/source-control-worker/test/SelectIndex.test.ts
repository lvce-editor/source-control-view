import { expect, test } from '@jest/globals'
import { DirentType, ViewMode } from '@lvce-editor/constants'
import { IconThemeWorker, ExtensionHost, ExtensionManagementWorker, RendererWorker as ParentRpc } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getDirectoryKey } from '../src/parts/GetDisplayItemsGroup/GetDisplayItemsGroup.ts'
import { selectIndex } from '../src/parts/SelectIndex/SelectIndex.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'
import { withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('selectIndex - invalid index', async (): Promise<void> => {
  const state: SourceControlState = createDefaultState()
  const newState = await selectIndex(state, -1)
  expect(newState).toBe(state)
})

test('selectIndex - directory', async (): Promise<void> => {
  const commandMap = {
    'FileSystem.readDirWithFileTypes': async (): Promise<never[]> => [],
    'IconTheme.getIcons': async (): Promise<never[]> => [],
  }
  ParentRpc.registerMockRpc(withRendererApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)

  const testItem = {
    badgeCount: 0,
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'test',
    groupId: 'test',
    icon: '',
    label: 'test',
    posInSet: 1,
    setSize: 1,
    type: DirentType.Directory,
  }

  const state: SourceControlState = {
    ...createDefaultState(),
    allGroups: [
      {
        id: 'test',
        items: [testItem],
        label: 'test',
      },
    ],
    enabledProviderIds: ['test'],
    items: [testItem],
  }
  const newState = await selectIndex(state, 0)
  expect(newState.expandedGroups['test']).toBe(true)
})

test('selectIndex - expanded directory', async (): Promise<void> => {
  const commandMap = {
    'FileSystem.readDirWithFileTypes': async (): Promise<never[]> => [],
    'IconTheme.getIcons': async (): Promise<never[]> => [],
  }
  ParentRpc.registerMockRpc(withRendererApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)

  const testItem = {
    badgeCount: 0,
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'test',
    groupId: 'test',
    icon: '',
    label: 'test',
    posInSet: 1,
    setSize: 1,
    type: DirentType.DirectoryExpanded,
  }

  const state: SourceControlState = {
    ...createDefaultState(),
    allGroups: [
      {
        id: 'test',
        items: [testItem],
        label: 'test',
      },
    ],
    enabledProviderIds: ['test'],
    expandedGroups: { test: true },
    items: [testItem],
  }
  const newState = await selectIndex(state, 0)
  expect(newState.expandedGroups['test']).toBe(false)
})

test('selectIndex - tree directory does not change the group expansion state', async (): Promise<void> => {
  const commandMap = {
    'FileSystem.readDirWithFileTypes': async (): Promise<never[]> => [],
    'IconTheme.getIcons': async (): Promise<never[]> => [],
  }
  IconThemeWorker.registerMockRpc(commandMap)
  ParentRpc.registerMockRpc(commandMap)

  const directory = '/src'
  const testItem = {
    badgeCount: 0,
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    depth: 0,
    detail: '',
    directory,
    file: '',
    groupId: 'test',
    icon: 'ChevronDown',
    label: 'src',
    posInSet: 1,
    setSize: 1,
    type: DirentType.DirectoryExpanded,
  }

  const state: SourceControlState = {
    ...createDefaultState(),
    allGroups: [
      {
        id: 'test',
        items: [{ file: '/src/test.ts', icon: '', iconTitle: '', strikeThrough: false }],
        label: 'test',
      },
    ],
    enabledProviderIds: ['test'],
    expandedGroups: { [getDirectoryKey('test', directory)]: true, test: true },
    items: [testItem],
    viewMode: ViewMode.Tree,
  }

  const newState = await selectIndex(state, 0)

  expect(newState.expandedGroups.test).toBe(true)
  expect(newState.expandedGroups[getDirectoryKey('test', directory)]).toBe(false)
})

test('selectIndex - file', async (): Promise<void> => {
  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'FileSystem.readFile': async (): Promise<string> => '',
    'IconTheme.getIcons': async (): Promise<never[]> => [],
    'Main.openUri': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))
  ParentRpc.registerMockRpc(withRendererApplicationRouting(parentCommandMap))
  IconThemeWorker.registerMockRpc(parentCommandMap)

  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => '',
  }
  ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const testItem = {
    badgeCount: 0,
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'test.txt',
    groupId: 'test',
    icon: '',
    label: 'test.txt',
    posInSet: 1,
    setSize: 1,
    type: DirentType.File,
  }

  const state: SourceControlState = {
    ...createDefaultState(),
    allGroups: [
      {
        id: 'test',
        items: [testItem],
        label: 'test',
      },
    ],
    enabledProviderIds: ['test'],
    items: [testItem],
    maxLineY: 1,
    root: '/test',
    visibleItems: [
      {
        ...testItem,
        buttons: [],
        fileIcon: '',
        indent: 16,
        index: 0,
      },
    ],
  }
  const newState = await selectIndex(state, 0)
  expect(newState.items[0].type).toBe(DirentType.File)
  expect(newState.selectedItems).toStrictEqual(['test\0test.txt'])
  expect(newState.anchorItem).toBe('test\0test.txt')
})

test('selectIndex - unknown item type', async (): Promise<void> => {
  const testItem = {
    badgeCount: 0,
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'test',
    groupId: 'test',
    icon: '',
    label: 'test',
    posInSet: 1,
    setSize: 1,
    type: 999,
  }

  const state: SourceControlState = {
    ...createDefaultState(),
    allGroups: [
      {
        id: 'test',
        items: [testItem],
        label: 'test',
      },
    ],
    enabledProviderIds: ['test'],
    items: [testItem],
  }
  const newState = await selectIndex(state, 0)
  expect(newState).toBe(state)
})
