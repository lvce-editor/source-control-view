import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickFile } from '../src/parts/HandleClickFile/HandleClickFile.ts'
import { getExpectedDiffUri, getExpectedSourceControlUri } from './test-util/GetExpectedDiffUri.ts'
import { withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'

const getOpenedUri = (invocations: readonly (readonly unknown[])[]): string => {
  const invocation = invocations.at(-1) as readonly unknown[]
  expect(invocation.slice(0, 3)).toStrictEqual(['Application.execute', invocation[1], 'Main.openUri'])
  return (invocation[3] as { readonly uri: string }).uri
}

test.each([100, 240, 799, 800, 1600])(
  'handleClickFile opens a diff uri regardless of the source control view width %i',
  async (width): Promise<void> => {
    using rendererRpc = RendererWorker.registerMockRpc(
      withRendererApplicationRouting({
        'Main.openUri': async (): Promise<void> => {},
      }),
    )
    const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace', width }

    const result = await handleClickFile(state, { file: 'src/index.ts', groupId: 'working-tree' })

    expect(result).toBe(state)
    expect(rendererRpc.invocations).toStrictEqual([
      [
        'Application.execute',
        '',
        'Main.openUri',
        { uri: getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/index.ts', '/workspace/src/index.ts') },
      ],
    ])
  },
)

test('handleClickFile does not read file contents before opening the diff', async (): Promise<void> => {
  using extensionRpc = ExtensionManagementWorker.registerMockRpc({})
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Application.execute': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), applicationId: 'preview-1', enabledProviderIds: ['git'], root: '/workspace', width: 800 }

  expect(await handleClickFile(state, { file: 'index.ts', groupId: 'index' })).toBe(state)
  expect(extensionRpc.invocations).toStrictEqual([])
  expect(rendererRpc.invocations).toStrictEqual([
    [
      'Application.execute',
      'preview-1',
      'Main.openUri',
      {
        uri: getExpectedDiffUri(
          'git',
          'index',
          '/workspace',
          'index.ts',
          getExpectedSourceControlUri('git', 'index', '/workspace', 'index.ts', 'INDEX'),
        ),
      },
    ],
  ])
})

test('handleClickFile opens a deleted file as the HEAD version against an empty right side', async (): Promise<void> => {
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace', width: 800 }

  const result = await handleClickFile(state, { decorationStrikeThrough: true, file: 'src/deleted.ts', groupId: 'working-tree' })

  expect(result).toBe(state)
  expect(getOpenedUri(rendererRpc.invocations)).toBe(getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/deleted.ts', 'untitled://'))
})

test('handleClickFile uses the first enabled provider and an empty group when the item has none', async (): Promise<void> => {
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), enabledProviderIds: ['first', 'second'], root: '/workspace', width: 800 }

  await handleClickFile(state, { decorationStrikeThrough: false, file: 'src/new.ts' })

  expect(getOpenedUri(rendererRpc.invocations)).toBe(getExpectedDiffUri('first', '', '/workspace', 'src/new.ts', '/workspace/src/new.ts'))
})

const partiallyStagedGroups = [
  { id: 'index', items: [{ file: 'src/staged.ts' }], label: 'Staged Changes' },
  { id: 'working-tree', items: [{ file: 'src/staged.ts' }, { file: 'src/other.ts' }], label: 'Changes' },
]

test('handleClickFile opens the unstaged changes of a partially staged file as the index against the working tree', async (): Promise<void> => {
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), allGroups: partiallyStagedGroups, enabledProviderIds: ['git'], root: '/workspace' }

  await handleClickFile(state, { file: 'src/staged.ts', groupId: 'working-tree' })

  expect(getOpenedUri(rendererRpc.invocations)).toBe(
    getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/staged.ts', '/workspace/src/staged.ts', 'INDEX'),
  )
})

test('handleClickFile opens the staged entry of a partially staged file as HEAD against the index', async (): Promise<void> => {
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), allGroups: partiallyStagedGroups, enabledProviderIds: ['git'], root: '/workspace' }

  await handleClickFile(state, { file: 'src/staged.ts', groupId: 'index' })

  expect(getOpenedUri(rendererRpc.invocations)).toBe(
    getExpectedDiffUri(
      'git',
      'index',
      '/workspace',
      'src/staged.ts',
      getExpectedSourceControlUri('git', 'index', '/workspace', 'src/staged.ts', 'INDEX'),
    ),
  )
})

test('handleClickFile keeps comparing unstaged-only files with HEAD', async (): Promise<void> => {
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), allGroups: partiallyStagedGroups, enabledProviderIds: ['git'], root: '/workspace' }

  await handleClickFile(state, { file: 'src/other.ts', groupId: 'working-tree' })

  expect(getOpenedUri(rendererRpc.invocations)).toBe(
    getExpectedDiffUri('git', 'working-tree', '/workspace', 'src/other.ts', '/workspace/src/other.ts'),
  )
})

test('handleClickFile propagates editor failures', async (): Promise<void> => {
  using _rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<never> => {
        throw new Error('editor unavailable')
      },
    }),
  )
  const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace' }

  await expect(handleClickFile(state, { file: 'index.ts' })).rejects.toThrow('editor unavailable')
})
