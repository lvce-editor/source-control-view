import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import { IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as UpdateIcons from '../src/parts/UpdateIcons/UpdateIcons.ts'

const commandMap = {
  'IconTheme.getFileIcon': async (): Promise<string[]> => ['icon1', 'icon2'],
  'IconTheme.getFolderIcon': async (): Promise<string[]> => ['icon1', 'icon2'],
  'IconTheme.getIcons': async (): Promise<string[]> => ['icon1', 'icon2'],
}

test('updateIcons - should update icons for visible items', async (): Promise<void> => {
  using mockRpc = IconThemeWorker.registerMockRpc(commandMap)
  const defaultState = CreateDefaultState.createDefaultState()
  const state: SourceControlState = {
    ...defaultState,
    items: ['file1.ts', 'file2.ts', 'file3.ts'].map((label, index) => ({
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      depth: 1,
      detail: '/test',
      file: `/test/${label}`,
      groupId: 'group',
      icon: '',
      label,
      posInSet: index + 1,
      setSize: 3,
      type: DirentType.File,
    })),
    maxLineY: 2,
    minLineY: 0,
  }

  const result = await UpdateIcons.updateIcons(state)

  expect(result.fileIconCache).toBeDefined()
  const { items, maxLineY, minLineY } = state
  expect(result.items).toStrictEqual(items)
  expect(result.minLineY).toBe(minLineY)
  expect(result.maxLineY).toBe(maxLineY)
  expect(mockRpc.invocations.length).toBeGreaterThan(0)
})

test('updateIcons - should handle empty visible items', async (): Promise<void> => {
  using mockRpc = IconThemeWorker.registerMockRpc(commandMap)
  const defaultState = CreateDefaultState.createDefaultState()
  const state: SourceControlState = {
    ...defaultState,
    items: [],
    maxLineY: 0,
    minLineY: 0,
  }

  const result = await UpdateIcons.updateIcons(state)

  expect(result.fileIconCache).toBeDefined()
  const { items } = state
  expect(result.items).toStrictEqual(items)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('updateIcons - should not request icons for group headers', async (): Promise<void> => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async (): Promise<readonly string[]> => ['file-icon'],
  })
  const defaultState = CreateDefaultState.createDefaultState()
  const state: SourceControlState = {
    ...defaultState,
    items: [
      {
        badgeCount: 1,
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: '',
        file: '',
        groupId: 'group',
        icon: 'ChevronDown',
        label: 'Changes',
        posInSet: 1,
        setSize: 1,
        type: DirentType.DirectoryExpanded,
      },
      {
        badgeCount: 0,
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: '/test',
        file: '/test/file1.ts',
        groupId: 'group',
        icon: '',
        label: 'file1.ts',
        posInSet: 1,
        setSize: 1,
        type: DirentType.File,
      },
    ],
    maxLineY: 2,
    minLineY: 0,
  }

  const result = await UpdateIcons.updateIcons(state)

  expect(result.fileIconCache).toStrictEqual({ '/test/file1.ts': 'file-icon' })
  expect(result.fileIconCache).not.toHaveProperty('Changes')
  expect(result.visibleItems[1].fileIcon).toBe('file-icon')
  expect(mockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'file1.ts', path: '/test/file1.ts', type: 1 }]]])
})
