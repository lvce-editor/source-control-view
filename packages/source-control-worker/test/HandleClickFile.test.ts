import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickFile } from '../src/parts/HandleClickFile/HandleClickFile.ts'
import { getExpectedDiffUri } from './test-util/GetExpectedDiffUri.ts'
import { withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'

const getOpenedUri = (invocations: readonly (readonly unknown[])[]): string => {
  const invocation = invocations.at(-1) as readonly unknown[]
  expect(invocation.slice(0, 3)).toEqual(['Application.execute', invocation[1], 'Main.openUri'])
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
    expect(rendererRpc.invocations).toEqual([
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
  expect(extensionRpc.invocations).toEqual([])
  expect(rendererRpc.invocations).toEqual([
    [
      'Application.execute',
      'preview-1',
      'Main.openUri',
      { uri: getExpectedDiffUri('git', 'index', '/workspace', 'index.ts', '/workspace/index.ts') },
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
