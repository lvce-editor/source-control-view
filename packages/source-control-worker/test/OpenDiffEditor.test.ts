import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { openDiffEditor } from '../src/parts/OpenDiffEditor/OpenDiffEditor.ts'
import { getExpectedDiffUri, getExpectedSourceControlUri } from './test-util/GetExpectedDiffUri.ts'
import { withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'

const modifiedFile = { deleted: false, file: 'src/file.ts', groupId: 'working-tree', providerId: 'git', root: '/workspace' }

test.each([100, 240, 799, 800, 1600])('openDiffEditor opens a diff uri regardless of the source control view width %i', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor(modifiedFile, '')

  expect(rpc.invocations).toStrictEqual([
    [
      'Application.execute',
      '',
      'Main.openUri',
      { uri: getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/file.ts', '/workspace/src/file.ts') },
    ],
  ])
})

test('openDiffEditor names the HEAD version instead of embedding its content', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor({ deleted: false, file: 'a b&c.ts', groupId: 'working-tree', providerId: 'git', root: 'file:///home/user/repo' }, '')

  const { uri } = rpc.invocations[0][3] as { readonly uri: string }
  const [left, right] = uri.slice('diff://'.length).split('<->', 2)
  expect(right).toBe('file:///home/user/repo/a b&c.ts')
  expect(left.startsWith('scm://?')).toBe(true)
  const params = new URLSearchParams(left.slice('scm://?'.length))
  expect(Object.fromEntries(params)).toStrictEqual({
    file: 'a b&c.ts',
    group: 'working-tree',
    provider: 'git',
    ref: 'HEAD',
    root: 'file:///home/user/repo',
  })
})

test('openDiffEditor opens a staged file as HEAD against the index', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor({ ...modifiedFile, groupId: 'index' }, '')

  expect(rpc.invocations).toStrictEqual([
    [
      'Application.execute',
      '',
      'Main.openUri',
      {
        uri: getExpectedDiffUri(
          'git',
          'index',
          '/workspace',
          'src/file.ts',
          getExpectedSourceControlUri('git', 'index', '/workspace', 'src/file.ts', 'INDEX'),
        ),
      },
    ],
  ])
})

test('openDiffEditor opens a staged deletion as HEAD against an empty right side', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor({ ...modifiedFile, deleted: true, groupId: 'index' }, '')

  expect(rpc.invocations).toStrictEqual([
    ['Application.execute', '', 'Main.openUri', { uri: getExpectedDiffUri('git', 'index', '/workspace', 'src/file.ts', 'untitled://') }],
  ])
})

test('openDiffEditor opens the unstaged changes of a partially staged file as the index against the working tree', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor({ ...modifiedFile, hasStagedChanges: true }, '')

  expect(rpc.invocations).toStrictEqual([
    [
      'Application.execute',
      '',
      'Main.openUri',
      { uri: getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/file.ts', '/workspace/src/file.ts', 'INDEX') },
    ],
  ])
})

test('openDiffEditor opens a deleted file against an empty right side', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor({ ...modifiedFile, deleted: true }, '')

  expect(rpc.invocations).toStrictEqual([
    ['Application.execute', '', 'Main.openUri', { uri: getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/file.ts', 'untitled://') }],
  ])
})

test('openDiffEditor targets the originating application', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Application.execute': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor(modifiedFile, 'preview-1')

  expect(rpc.invocations).toStrictEqual([
    [
      'Application.execute',
      'preview-1',
      'Main.openUri',
      { uri: getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/file.ts', '/workspace/src/file.ts') },
    ],
  ])
})

test('openDiffEditor propagates editor failures', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<never> => {
        throw new Error('editor unavailable')
      },
    }),
  )

  await expect(openDiffEditor(modifiedFile, '')).rejects.toThrow('editor unavailable')
  expect(rpc.invocations).toHaveLength(1)
})
