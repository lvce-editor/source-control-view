import { expect, test } from '@jest/globals'
import { IconThemeWorker, ExtensionHost, ExtensionManagementWorker, RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleWorkspaceRefresh } from '../src/parts/HandleWorkspaceRefresh/HandleWorkspaceRefresh.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('handleWorkspaceRefresh should discover newly available source control providers', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getFeatures': async (): Promise<{ showGenerateCommitMessageButton: boolean }> => ({
      showGenerateCommitMessageButton: false,
    }),
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly never[]> => [],
    'ExtensionHostSourceControl.getIconDefinitions': async (): Promise<readonly string[]> => [],
  }
  using mockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)
  using extensionManagementMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    }),
  )

  const rendererCommandMap = {
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<boolean> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  IconThemeWorker.registerMockRpc(rendererCommandMap)
  RendererWorker.registerMockRpc(rendererCommandMap)
  TextMeasurementWorker.registerMockRpc(rendererCommandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    enabledProviderIds: [],
    inputValue: 'existing commit message',
    workspaceUri: '/test',
  }
  const result = await handleWorkspaceRefresh(state)

  expect(result.enabledProviderIds).toStrictEqual(['git'])
  expect(result.inputValue).toBe('existing commit message')
  expect(mockRpc.invocations).toContainEqual(['ExtensionHostSourceControl.getEnabledProviderIds', 'file', '/test'])
  expect(extensionManagementMockRpc.invocations.filter((invocation) => invocation[2] === 'Extensions.getAllExtensions')).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', 0],
    ['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', 0],
    ['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', 0],
    ['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', 0],
  ])
})

test('handleWorkspaceRefresh should update empty actions when no provider is available', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => [],
  }
  using mockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  using _activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
      'Extensions.getAllExtensions': async () => [
        { sourceControlEmptyAction: { command: 'scm.init', label: 'Initialize Repository', schemes: ['file'] } },
      ],
    }),
  )
  const rendererCommandMap = {
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<boolean> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  IconThemeWorker.registerMockRpc(rendererCommandMap)
  RendererWorker.registerMockRpc(rendererCommandMap)
  TextMeasurementWorker.registerMockRpc(rendererCommandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    inputValue: 'existing commit message',
    workspaceUri: '/test',
  }
  const result = await handleWorkspaceRefresh(state)

  expect(result.enabledProviderIds).toStrictEqual([])
  expect(result.emptyActions).toStrictEqual([{ command: 'scm.init', label: 'Initialize Repository' }])
  expect(result.inputValue).toBe('existing commit message')
  expect(mockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getEnabledProviderIds', 'file', '/test']])
})

test('handleWorkspaceRefresh keeps the lightweight refresh when an active provider is unchanged', async () => {
  using _mockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'ExtensionHostSourceControl.getEnabledProviderIds': async () => ['git'],
      'ExtensionHostSourceControl.getGroups': async () => [],
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  const enabledProviderIds = ['git']
  const state: SourceControlState = {
    ...createDefaultState(),
    enabledProviderIds,
    workspaceUri: '/test',
  }

  const result = await handleWorkspaceRefresh(state)

  expect(result.enabledProviderIds).toBe(enabledProviderIds)
})

const registerProviderMocks = (providerIds: readonly string[]): Disposable[] => {
  const rendererCommandMap = {
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<boolean> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  return [
    ExtensionHost.registerMockRpc({
      'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => providerIds,
      'ExtensionHostSourceControl.getFeatures': async (): Promise<{ showGenerateCommitMessageButton: boolean }> => ({
        showGenerateCommitMessageButton: false,
      }),
      'ExtensionHostSourceControl.getGroups': async (): Promise<readonly never[]> => [],
      'ExtensionHostSourceControl.getIconDefinitions': async (): Promise<readonly string[]> => [],
    }),
    ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.activateByEvent': async (): Promise<void> => {},
        'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
      }),
    ),
    IconThemeWorker.registerMockRpc(rendererCommandMap),
    RendererWorker.registerMockRpc(rendererCommandMap),
    TextMeasurementWorker.registerMockRpc(rendererCommandMap),
  ]
}

test('handleWorkspaceRefresh reloads when a provider is added', async (): Promise<void> => {
  const mocks = registerProviderMocks(['git', 'hg'])
  try {
    const state: SourceControlState = {
      ...createDefaultState(),
      enabledProviderIds: ['git'],
      workspaceUri: '/test',
    }
    const result = await handleWorkspaceRefresh(state)
    expect(result.enabledProviderIds).toStrictEqual(['git', 'hg'])
  } finally {
    for (const mock of mocks) {
      mock[Symbol.dispose]()
    }
  }
})

test('handleWorkspaceRefresh reloads when a provider is replaced', async (): Promise<void> => {
  const mocks = registerProviderMocks(['hg'])
  try {
    const state: SourceControlState = {
      ...createDefaultState(),
      enabledProviderIds: ['git'],
      workspaceUri: '/test',
    }
    const result = await handleWorkspaceRefresh(state)
    expect(result.enabledProviderIds).toStrictEqual(['hg'])
  } finally {
    for (const mock of mocks) {
      mock[Symbol.dispose]()
    }
  }
})
