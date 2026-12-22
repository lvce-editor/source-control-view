import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { openChanges } from '../src/parts/OpenChanges/OpenChanges.ts'
import { openContainingFolder } from '../src/parts/OpenContainingFolder/OpenContainingFolder.ts'
import { openFile } from '../src/parts/OpenFile/OpenFile.ts'
import { openFileHead } from '../src/parts/OpenFileHead/OpenFileHead.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

const item = {
  badgeCount: 0,
  decorationIcon: '',
  decorationIconTitle: '',
  decorationStrikeThrough: false,
  detail: '',
  file: 'test.css',
  groupId: 'working-tree',
  icon: '',
  label: 'test.css',
  posInSet: 1,
  setSize: 1,
  type: 8,
}

test('open file targets the owning application', async () => {
  using rpc = RendererWorker.registerMockRpc({ 'Application.execute': async (): Promise<void> => {} })
  const state = { ...createDefaultState(), applicationId: 'preview' }
  expect(await openFile(state, '/workspace/test.css')).toBe(state)
  expect(rpc.invocations).toStrictEqual([['Application.execute', 'preview', 'Main.openUri', { uri: 'file:///workspace/test.css' }]])
})

test.each([
  {
    name: 'open file escapes filesystem paths when converting to a file uri',
    value: '/workspace/test file #1.css',
    value2: 'file:///workspace/test%20file%20%231.css',
  },
  { name: 'open file preserves existing uris', value: 'file:///workspace/test.css', value2: 'file:///workspace/test.css' },
  {
    name: 'open file converts Windows filesystem paths to file uris',
    value: 'C:\\workspace\\test file.css',
    value2: 'file:///C:/workspace/test%20file.css',
  },
] as const)('$name', async ({ value, value2 }) => {
  using rpc = RendererWorker.registerMockRpc({ 'Application.execute': async (): Promise<void> => {} })
  const state = { ...createDefaultState(), applicationId: 'preview' }
  await openFile(state, value)
  expect(rpc.invocations).toStrictEqual([['Application.execute', 'preview', 'Main.openUri', { uri: value2 }]])
})

test('open HEAD uses original provider contents and application routing', async () => {
  using extension = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.invokeForApplication': async (_applicationId: string, method: string): Promise<string | undefined> =>
        method === 'ExtensionHostSourceControl.getFileBefore' ? 'original contents' : undefined,
    }),
  )
  using renderer = RendererWorker.registerMockRpc({ 'Application.execute': async (): Promise<void> => {} })
  const state = { ...createDefaultState(), applicationId: 'preview', enabledProviderIds: ['git'], items: [item], root: '/workspace' }
  expect(await openFileHead(state, '/workspace/test.css')).toBe(state)
  expect(extension.invocations.at(-1)).toStrictEqual([
    'Extensions.invokeForApplication',
    'preview',
    'ExtensionHostSourceControl.getFileBefore',
    'git',
    'test.css',
  ])
  expect(renderer.invocations).toStrictEqual([['Application.execute', 'preview', 'Main.openUri', { uri: 'data://original contents' }]])
})

test('open HEAD of a deleted file shows a warning instead of opening content', async () => {
  using extension = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.invokeForApplication': async (): Promise<string> => 'original contents',
    }),
  )
  using renderer = RendererWorker.registerMockRpc({ 'Application.execute': async (): Promise<void> => {} })
  const deletedItem = { ...item, decorationStrikeThrough: true, file: 'src/deleted.css', label: 'deleted.css' }
  const state = { ...createDefaultState(), applicationId: 'preview', enabledProviderIds: ['git'], items: [deletedItem], root: '/workspace' }
  expect(await openFileHead(state, '/workspace/src/deleted.css')).toBe(state)
  expect(extension.invocations).toStrictEqual([])
  expect(renderer.invocations).toStrictEqual([
    ['Application.execute', 'preview', 'Notification.create', 'warning', 'HEAD version of "deleted.css" is not available.'],
  ])
})

test('stale file entries do not open content', async () => {
  const state = createDefaultState()
  expect(await openFileHead(state, '/missing')).toBe(state)
  expect(await openChanges(state, '/missing')).toBe(state)
})

test('open containing folder uses native folder command', async () => {
  using rpc = RendererWorker.registerMockRpc({ 'OpenNativeFolder.openNativeFolder': async (): Promise<void> => {} })
  const state = createDefaultState()
  expect(await openContainingFolder(state, '/workspace/test.css')).toBe(state)
  expect(rpc.invocations).toStrictEqual([['OpenNativeFolder.openNativeFolder', '/workspace/test.css']])
})
