import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import { IconThemeWorker, RendererWorker as ParentRpc, ExtensionHost, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickAt } from '../src/parts/HandleClickAt/HandleClickAt.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('handleClickAt - with name', async () => {
  const state: SourceControlState = createDefaultState()
  const result = await handleClickAt(state, 100, 100, 'test')
  expect(result).toBeDefined()
})

test('handleClickAt - without name', async () => {
  const state: SourceControlState = createDefaultState()
  const result = await handleClickAt(state, 100, 100, '')
  expect(result).toBeDefined()
})

test('handleClickAt - dispatches a file button by target name', async () => {
  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))
  IconThemeWorker.registerMockRpc(parentCommandMap)
  ParentRpc.registerMockRpc(parentCommandMap)
  const extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getGroups': async (): Promise<{ allGroups: never[]; gitRoot: string }> => ({
      allGroups: [],
      gitRoot: '/test',
    }),
    'Extensions.executeCommand': async (): Promise<void> => {},
  })

  const state: SourceControlState = {
    ...createDefaultState(),
    visibleItems: [
      {
        badgeCount: 0,
        buttons: [{ command: 'sample.stage', icon: 'Add', label: 'Stage' }],
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: '',
        file: 'test.css',
        fileIcon: '',
        groupId: 'working-tree',
        icon: '',
        indent: 0,
        index: 0,
        label: 'test.css',
        posInSet: 1,
        setSize: 1,
        type: 0,
      },
    ],
  }

  await handleClickAt(state, 100, 50, 'Stage')

  expect(extensionHostMockRpc.invocations).toContainEqual(['Extensions.executeCommand', 'sample.stage', 'test.css'])
})

test('handleClickAt - selects the row from data-index even when the pointer position maps to another row', async () => {
  const createFileItem = (file: string): SourceControlState['items'][number] => ({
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
  const items = ['a.txt', 'b.txt', 'c.txt', 'd.txt', 'e.txt'].map(createFileItem)
  const state: SourceControlState = {
    ...createDefaultState(),
    anchorItem: 'changes\0a.txt',
    headerHeight: 50,
    itemHeight: 30,
    items,
    maxLineY: items.length,
    minLineY: 0,
    y: 100,
  }
  // y=180 maps to row 1 by coordinates, but the clicked row has data-index 3.
  const result = await handleClickAt(state, 0, 180, '', true, '3')
  expect(result.focusedIndex).toBe(3)
  expect(result.selectedItems).toStrictEqual(['changes\0a.txt', 'changes\0b.txt', 'changes\0c.txt', 'changes\0d.txt'])
})
