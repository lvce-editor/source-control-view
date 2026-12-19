import { expect, test } from '@jest/globals'
import { ExtensionHost, ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickFile } from '../src/parts/HandleClickFile/HandleClickFile.ts'
import { withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test.each([100, 240, 799, 800, 1600])(
  'handleClickFile opens a diff uri regardless of the source control view width %i',
  async (width): Promise<void> => {
    using extensionRpc = ExtensionHost.registerMockRpc({
      'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => 'old content',
    })
    using _activationRpc = ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.activateByEvent': async (): Promise<void> => {},
      }),
    )
    using rendererRpc = RendererWorker.registerMockRpc(
      withRendererApplicationRouting({
        'FileSystem.readFile': async (): Promise<string> => 'new content',
        'Main.openUri': async (): Promise<void> => {},
      }),
    )
    const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace', width }

    const result = await handleClickFile(state, { file: 'src/index.ts' })

    expect(result).toBe(state)
    expect(extensionRpc.invocations).toEqual([['ExtensionHostSourceControl.getFileBefore', 'git', 'src/index.ts']])
    expect(rendererRpc.invocations).toContainEqual(['Application.execute', '', 'FileSystem.readFile', '/workspace/src/index.ts'])
    expect(rendererRpc.invocations.at(-1)).toEqual([
      'Application.execute',
      '',
      'Main.openUri',
      { uri: 'diff://data://old content<->/workspace/src/index.ts' },
    ])
  },
)

test('handleClickFile routes all operations to the originating application', async (): Promise<void> => {
  using extensionRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.invokeForApplication': async (_applicationId: string, method: string): Promise<string | undefined> => {
        if (method === 'ExtensionHostSourceControl.getFileBefore') {
          return 'original'
        }
        return undefined
      },
    }),
  )
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Application.execute': async (): Promise<string> => 'modified',
    }),
  )
  const state = { ...createDefaultState(), applicationId: 'preview-1', enabledProviderIds: ['git'], root: '/workspace', width: 800 }

  expect(await handleClickFile(state, { file: 'index.ts' })).toBe(state)
  expect(extensionRpc.invocations).toEqual([
    ['Extensions.invokeForApplication', 'preview-1', 'Extensions.activateByEvent', 'none'],
    ['Extensions.invokeForApplication', 'preview-1', 'ExtensionHostSourceControl.getFileBefore', 'git', 'index.ts'],
  ])
  expect(rendererRpc.invocations).toEqual([
    ['Application.execute', 'preview-1', 'FileSystem.readFile', '/workspace/index.ts'],
    ['Application.execute', 'preview-1', 'Main.openUri', { uri: 'diff://data://original<->/workspace/index.ts' }],
  ])
})

test.each(['provider', 'filesystem'])('handleClickFile does not open a diff after a %s failure', async (failure): Promise<void> => {
  using extensionRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => {
      if (failure === 'provider') {
        throw new Error('provider failed')
      }
      return 'old content'
    },
  })
  using _activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'FileSystem.readFile': async (): Promise<string> => {
        if (failure === 'filesystem') {
          throw new Error('filesystem failed')
        }
        return 'new content'
      },
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace' }

  await expect(handleClickFile(state, { file: 'index.ts' })).rejects.toThrow(`${failure} failed`)
  expect(extensionRpc.invocations).toEqual([['ExtensionHostSourceControl.getFileBefore', 'git', 'index.ts']])
  expect(rendererRpc.invocations.some((invocation) => invocation[2] === 'Main.openUri')).toBe(false)
})

test('handleClickFile opens a deleted file as HEAD content against an empty right side without reading the working tree', async (): Promise<void> => {
  using extensionRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => 'old content',
  })
  using _activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  using rendererRpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'FileSystem.readFile': async (): Promise<string> => {
        throw new Error('deleted file does not exist')
      },
      'Main.openUri': async (): Promise<void> => {},
    }),
  )
  const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace', width: 800 }

  const result = await handleClickFile(state, { decorationStrikeThrough: true, file: 'src/deleted.ts' })

  expect(result).toBe(state)
  expect(extensionRpc.invocations).toEqual([['ExtensionHostSourceControl.getFileBefore', 'git', 'src/deleted.ts']])
  expect(rendererRpc.invocations.some((invocation) => invocation[2] === 'FileSystem.readFile')).toBe(false)
  expect(rendererRpc.invocations.at(-1)).toEqual(['Application.execute', '', 'Main.openUri', { uri: 'diff://data://old content<->untitled://' }])
})

test.each(['added', 'untracked'])(
  'handleClickFile opens a %s file with an empty left side when the provider has no HEAD version',
  async (): Promise<void> => {
    using extensionRpc = ExtensionHost.registerMockRpc({
      'ExtensionHostSourceControl.getFileBefore': async (): Promise<string> => '',
    })
    using _activationRpc = ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.activateByEvent': async (): Promise<void> => {},
      }),
    )
    using rendererRpc = RendererWorker.registerMockRpc(
      withRendererApplicationRouting({
        'FileSystem.readFile': async (): Promise<string> => 'new content',
        'Main.openUri': async (): Promise<void> => {},
      }),
    )
    const state = { ...createDefaultState(), enabledProviderIds: ['git'], root: '/workspace', width: 800 }

    const result = await handleClickFile(state, { decorationStrikeThrough: false, file: 'src/new.ts' })

    expect(result).toBe(state)
    expect(extensionRpc.invocations).toEqual([['ExtensionHostSourceControl.getFileBefore', 'git', 'src/new.ts']])
    expect(rendererRpc.invocations).toContainEqual(['Application.execute', '', 'FileSystem.readFile', '/workspace/src/new.ts'])
    expect(rendererRpc.invocations.at(-1)).toEqual(['Application.execute', '', 'Main.openUri', { uri: 'diff://data://<->/workspace/src/new.ts' }])
  },
)
