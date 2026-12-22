import { expect, test } from '@jest/globals'
import { IconThemeWorker, ExtensionHost, ExtensionManagementWorker, RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { loadContent } from '../src/parts/LoadContent/LoadContent.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('loadContent - returns an error state when loading fails', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => {
      throw new Error('Unable to read repository state')
    },
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    loading: true,
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect(result.initial).toBe(false)
  expect(result.loading).toBe(false)
  expect(result.providerUnavailableMessage).toBe('Unable to read repository state')
})

test('loadContent - basic with empty state', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = createDefaultState()
  const result = await loadContent(state, {})

  expect(result).toBeDefined()
  expect(result.enabledProviderIds).toStrictEqual([])
  expect(result.allGroups).toStrictEqual([])
  expect(result.items).toStrictEqual([])
  expect(result.visibleItems).toStrictEqual([])
  expect(result.providerUnavailableMessage).toBe('No workspace is open.')
  expect(result.inputValue).toBe('')
  expect(result.inputPlaceholder).toBeDefined()
  // Empty input returns lineHeight + inputPadding * 2
  const { inputLineHeight, inputPadding } = state
  expect(result.inputBoxHeight).toBe(inputLineHeight + inputPadding * 2)
})

test('loadContent - handles a missing workspace uri without querying source control providers', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => {
      throw new Error('expected value to be of type string')
    },
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state = {
    ...createDefaultState(),
    workspaceUri: undefined as unknown as string,
  }
  const result = await loadContent(state, {})

  expect(result.enabledProviderIds).toStrictEqual([])
  expect(result.providerUnavailableMessage).toBe('No workspace is open.')
})

test('loadContent - with saved state inputValue', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 45,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = createDefaultState()
  const savedState = {
    inputValue: 'test commit message',
  }
  const result = await loadContent(state, savedState)

  expect(result.inputValue).toBe('test commit message')
  expect(result.inputBoxHeight).toBe(53) // 45 from RPC + inputPadding * 2 (4 * 2 = 8)
})

test('loadContent - prepopulates an empty initial input with the provider default commit message', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getDefaultCommitMessage': async (): Promise<string> => "Merge branch 'feature' into main",
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect(result.inputValue).toBe("Merge branch 'feature' into main")
})

test('loadContent - preserves a saved empty input instead of restoring a stale default', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getDefaultCommitMessage': async (): Promise<string> => "Merge branch 'feature' into main",
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, { inputValue: '' })

  expect(result.inputValue).toBe('')
})

test('loadContent - with enabled providers', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getFeatures': async (): Promise<{ showGenerateCommitMessageButton: boolean }> => ({
      showGenerateCommitMessageButton: false,
    }),
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
      {
        id: 'builtin.git',
        'source-control-icons': ['icon1', 'icon2'],
        uri: 'https://example.com/extensions/builtin.git',
      },
    ],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect(result.enabledProviderIds).toStrictEqual(['git'])
  expect(result.iconDefinitions).toStrictEqual([
    'https://example.com/extensions/builtin.git/icon1',
    'https://example.com/extensions/builtin.git/icon2',
  ])
  expect(result.decorationIcons).toStrictEqual([
    'https://example.com/extensions/builtin.git/icon1',
    'https://example.com/extensions/builtin.git/icon2',
  ])
  expect(result.showGenerateCommitMessageButton).toBe(false)
})

test('loadContent - issues independent requests concurrently', async (): Promise<void> => {
  const started: string[] = []
  const { promise: gate, resolve: release } = Promise.withResolvers<void>()
  const gated = (name: string, value: unknown) => async (): Promise<unknown> => {
    started.push(name)
    await gate
    return value
  }
  const commandMap = {
    'ExtensionHostSourceControl.getDefaultCommitMessage': gated('getDefaultCommitMessage', "Merge branch 'feature' into main"),
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': gated('getGroups', []),
    'Extensions.activateByEvent': async (): Promise<void> => {},
    // getIconDefinitions reads extensions first, so gate that read to observe its in-flight request.
    'Extensions.getAllExtensions': gated('Extensions.getAllExtensions', []),
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': gated('Preferences.get', false),
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    workspaceUri: '/test/workspace',
  }
  const resultPromise = loadContent(state, {})
  // Bounded microtask drain until every required request has started. A sequential implementation starts only one of them and fails below instead of hanging.
  const requiredStarts = ['getDefaultCommitMessage', 'getGroups', 'Extensions.getAllExtensions', 'Preferences.get']
  for (let i = 0; i < 1000 && requiredStarts.some((name) => !started.includes(name)); i++) {
    await Promise.resolve()
  }
  const startedBeforeRelease = [...started]
  release()
  const result = await resultPromise

  expect(startedBeforeRelease).toStrictEqual(
    expect.arrayContaining(['getDefaultCommitMessage', 'getGroups', 'Extensions.getAllExtensions', 'Preferences.get']),
  )
  expect(result.inputValue).toBe("Merge branch 'feature' into main")
  expect(result.providerUnavailableMessage).toBe('')
})

test('loadContent - uses short paths for packaged builtin git decoration icons', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getFeatures': async (): Promise<{ showGenerateCommitMessageButton: boolean }> => ({
      showGenerateCommitMessageButton: false,
    }),
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
      {
        id: 'builtin.git',
        'source-control-icons': ['./icons/dark/status-modified.svg'],
        uri: 'file:///usr/lib/lvce/resources/app/static/abc123/extensions/builtin.git',
      },
    ],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    assetDir: '/abc123',
    platform: 2,
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect(result.iconDefinitions).toStrictEqual(['/abc123/extensions/builtin.git/icons/dark/status-modified.svg'])
  expect(result.decorationIcons).toStrictEqual(['/abc123/extensions/builtin.git/icons/dark/status-modified.svg'])
})

test('loadContent - with groups', async (): Promise<void> => {
  const mockGroups = [
    {
      id: 'group1',
      items: [
        {
          file: '/test/file1.js',
          icon: 'icon1',
          iconTitle: 'Modified',
          strikeThrough: false,
        },
      ],
      label: 'Changes',
    },
  ]

  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => mockGroups,
    'ExtensionHostSourceControl.getIconDefinitions': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect(result.allGroups).toStrictEqual(mockGroups)
  expect(result.items).toBeDefined()
  expect(result.items.length).toBeGreaterThan(0)
})

test.each([
  [11, 34],
  [20, 48],
  [0, 0],
])('loadContent - with source control actions and header spacing %s, %s', async (inputPaddingBlock, buttonBlockHeight): Promise<void> => {
  const mockExtensions = [
    {
      'source-control-actions': {
        action1: [{ command: 'command1', label: 'label1' }],
        action2: [{ command: 'command2', label: 'label2' }],
      },
      'source-control-buttons': [
        {
          command: 'git.commitAndSync',
          icon: 'Check',
          id: 'git.commitAndSync',
          label: 'Commit & Sync',
        },
      ],
    },
  ]

  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [],
    'ExtensionHostSourceControl.getIconDefinitions': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => mockExtensions,
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    buttonBlockHeight,
    inputPaddingBlock,
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect({ ...result.actionsCache }).toStrictEqual({
    action1: [{ command: 'command1', label: 'label1' }],
    action2: [{ command: 'command2', label: 'label2' }],
  })
  expect(result.sourceControlButtons).toStrictEqual([
    {
      command: 'git.commitAndSync',
      icon: 'Check',
      id: 'git.commitAndSync',
      label: 'Commit & Sync',
    },
  ])
  expect(result.headerHeight).toBe(result.inputBoxHeight + inputPaddingBlock + buttonBlockHeight)
})

test('loadContent - calculates scroll bar and visible items correctly', async (): Promise<void> => {
  const mockGroups = [
    {
      id: 'group1',
      items: [
        {
          file: '/test/file1.js',
          icon: 'icon1',
          iconTitle: 'Modified',
          strikeThrough: false,
        },
        {
          file: '/test/file2.js',
          icon: 'icon2',
          iconTitle: 'Modified',
          strikeThrough: false,
        },
      ],
      label: 'Changes',
    },
  ]

  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => mockGroups,
    'ExtensionHostSourceControl.getIconDefinitions': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => ['icon1', 'icon2'],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    height: 200,
    itemHeight: 20,
    minimumSliderSize: 30,
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, {})

  expect(result.scrollBarHeight).toBeDefined()
  expect(result.maxLineY).toBeGreaterThanOrEqual(0)
  expect(result.visibleItems).toBeDefined()
  expect(result.finalDeltaY).toBeDefined()
})

test('loadContent - restores tree view mode from saved state', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => ['git'],
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [],
    'ExtensionHostSourceControl.getIconDefinitions': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    workspaceUri: '/test/workspace',
  }
  const result = await loadContent(state, { viewMode: 2 })

  expect(result.viewMode).toBe(2)
})

test('loadContent - keeps the current view mode when saved state has no valid viewMode', async (): Promise<void> => {
  const commandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => [],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<unknown> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(commandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))
  IconThemeWorker.registerMockRpc(commandMap)
  RendererWorker.registerMockRpc(commandMap)
  TextMeasurementWorker.registerMockRpc(commandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    viewMode: 2,
  }
  const resultWithoutViewMode = await loadContent(state, {})
  const resultWithInvalidViewMode = await loadContent(state, { viewMode: 42 })
  expect(resultWithoutViewMode.viewMode).toBe(2)
  expect(resultWithInvalidViewMode.viewMode).toBe(2)
})
