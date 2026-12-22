import { afterEach, beforeAll, beforeEach, expect, jest, test } from '@jest/globals'
import { PlatformType } from '@lvce-editor/constants'
import { ExtensionHost, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { RendererWorker as ParentRpc } from '@lvce-editor/rpc-registry'
import { clearActivatedEvents } from '../src/parts/ActivateByEvent/ActivateByEvent.ts'
import * as SourceControl from '../src/parts/SourceControl/SourceControl.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

beforeAll(() => {
  const commandMap = {}
  ParentRpc.registerMockRpc(commandMap)
})

beforeEach((): void => {
  clearActivatedEvents()
})

afterEach((): void => {
  jest.useRealTimers()
})

test('acceptInput should call ExtensionHostSourceControl.acceptInput', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.acceptInput': async (): Promise<void> => {},
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))
  await SourceControl.acceptInput('test-provider', 'test-input', '/test-asset-dir', 1, '')
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.acceptInput', 'test-provider', 'test-input']])
})

test('generateCommitMessage should call ExtensionHostSourceControl.generateCommitMessage', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.generateCommitMessage': async (): Promise<string> => 'feat: generated',
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.generateCommitMessage('test-provider', '/test-asset-dir', 1, '')
  expect(result).toBe('feat: generated')
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.generateCommitMessage', 'test-provider']])
})

test('getShowGenerateCommitMessageButton should read provider features', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getFeatures': async (): Promise<{ showGenerateCommitMessageButton: boolean }> => ({
      showGenerateCommitMessageButton: false,
    }),
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getShowGenerateCommitMessageButton('test-provider', '/test-asset-dir', 1, '')
  expect(result).toBe(false)
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getFeatures', 'test-provider']])
})

test('getShowGenerateCommitMessageButton should default to true when provider features are unavailable', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getFeatures': async (): Promise<never> => {
      throw new Error('method not implemented')
    },
  }
  ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getShowGenerateCommitMessageButton('test-provider', '/test-asset-dir', 1, '')
  expect(result).toBe(true)
})

test('getChangedFiles should call ExtensionHostSourceControl.getChangedFiles', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHost.sourceControlGetChangedFiles': async (): Promise<never[]> => [],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getChangedFiles('test-provider', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual([])
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHost.sourceControlGetChangedFiles', 'test-provider']])
})

test('getCurrentBranch should return the first available provider branch', async (): Promise<void> => {
  const extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getCurrentBranch': async (providerId: string): Promise<string | undefined> =>
      providerId === 'git' ? 'main' : undefined,
  })
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  const result = await SourceControl.getCurrentBranch(['other', 'git'], '/test/root', '/test-asset-dir', 1, '')

  expect(result).toBe('main')
  expect(extensionHostMockRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getCurrentBranch', 'other', '/test/root'],
    ['ExtensionHostSourceControl.getCurrentBranch', 'git', '/test/root'],
  ])
})

test('getCurrentBranch should use an empty fallback when providers do not expose a branch', async (): Promise<void> => {
  const extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getCurrentBranch': async (): Promise<undefined> => undefined,
  })
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  const result = await SourceControl.getCurrentBranch(['provider'], '/test/root', '/test-asset-dir', 1, '')

  expect(result).toBe('')
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getCurrentBranch', 'provider', '/test/root']])
})

test('getDefaultCommitMessage should return the first provider message', async (): Promise<void> => {
  const extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getDefaultCommitMessage': async (providerId: string, root: string): Promise<string | undefined> =>
      providerId === 'git' ? `Merge branch into ${root}` : undefined,
  })
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  const result = await SourceControl.getDefaultCommitMessage(['other', 'git'], '/test/root', '/test-asset-dir', 1, '')

  expect(result).toBe('Merge branch into /test/root')
  expect(extensionHostMockRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getDefaultCommitMessage', 'other', '/test/root'],
    ['ExtensionHostSourceControl.getDefaultCommitMessage', 'git', '/test/root'],
  ])
})

test('getBadgeCount should call ExtensionHostSourceControl.getBadgeCount for each provider', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getBadgeCount': async (providerId: string): Promise<number> => (providerId === 'test-provider-1' ? 2 : 3),
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getBadgeCount(['test-provider-1', 'test-provider-2'], '/test-asset-dir', 1, '')
  expect(result).toBe(5)
  expect(extensionHostMockRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getBadgeCount', 'test-provider-1'],
    ['ExtensionHostSourceControl.getBadgeCount', 'test-provider-2'],
  ])
})

test('getWorkspaceBadgeCount should activate providers and get badge count', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getBadgeCount': async (): Promise<number> => 4,
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<string[]> => ['test-provider'],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getWorkspaceBadgeCount('file:///test-root', '/test-asset-dir', 1, '')
  expect(result).toBe(4)
  expect(extensionHostMockRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getEnabledProviderIds', 'file', 'file:///test-root'],
    ['ExtensionHostSourceControl.getBadgeCount', 'test-provider'],
  ])
})

test('getFileBefore should call ExtensionHostSourceControl.getFileBefore', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getFileBefore': async (): Promise<Record<string, never>> => ({}),
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getFileBefore('test-provider', 'test-file', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual({})
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getFileBefore', 'test-provider', 'test-file']])
})

test.todo('add should call ExtensionHostSourceControl.add')

test.todo('discard should call ExtensionHostSourceControl.discard')

test('getEnabledProviderIds should call ExtensionHostSourceControl.getEnabledProviderIds', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<string[]> => ['test-provider'],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getEnabledProviderIds('test-scheme', 'test-root', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual(['test-provider'])
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getEnabledProviderIds', 'test-scheme', 'test-root']])
})

test('getGroups should call ExtensionHostSourceControl.getGroups', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getGroups': async (): Promise<never[]> => [],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getGroups('test-provider', 'test-root', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual([])
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getGroups', 'test-provider', 'test-root']])
})

test('getFileDecorations should call ExtensionHostSourceControl.getFileDecorations', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getFileDecorations': async (): Promise<never[]> => [],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const parentCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(parentCommandMap))

  const result = await SourceControl.getFileDecorations('test-provider', ['test-uri'], '/test-asset-dir', 1, '')
  expect(result).toStrictEqual([])
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getFileDecorations', 'test-provider', ['test-uri']]])
})

test('getIconDefinitions should return empty array when providerIds is empty', async (): Promise<void> => {
  const result = await SourceControl.getIconDefinitions([], '/assets', 1, '')
  expect(result).toStrictEqual([])
})

test('getIconDefinitions should load icon definitions from extension metadata', async (): Promise<void> => {
  const extensionManagementMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.provider1',
          'source-control-icons': ['icon1.svg', 'icon2.svg'],
          uri: 'https://example.com/provider1',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['provider1', 'provider2'], '/assets', 1, '')
  expect(result).toStrictEqual(['https://example.com/provider1/icon1.svg', 'https://example.com/provider1/icon2.svg'])
  expect(extensionManagementMockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '/assets', 1]])
})

test('getIconDefinitions should normalize icon uri dot segments', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['./icons/dark/status-modified.svg', 'icons/dark/../dark/status-added.svg'],
          uri: 'https://example.com/extensions/builtin.git',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/assets', 1, '')
  expect(result).toStrictEqual([
    'https://example.com/extensions/builtin.git/icons/dark/status-modified.svg',
    'https://example.com/extensions/builtin.git/icons/dark/status-added.svg',
  ])
})

test('getIconDefinitions should convert desktop file urls to remote urls', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['./icons/status-modified.svg'],
          uri: 'file:///usr/lib/lvce-editor/extensions/builtin.git',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/assets', 2, '')
  expect(result).toStrictEqual(['/remote/usr/lib/lvce-editor/extensions/builtin.git/icons/status-modified.svg'])
})

test.each([
  {
    description: 'does not produce a double slash for file urls with extra leading slashes',
    expected: '/remote/usr/lib/lvce-editor/extensions/builtin.git/icons/dark/status-deleted.svg',
    platform: 2,
    uri: 'file:////usr/lib/lvce-editor/extensions/builtin.git',
  },
  {
    description: 'uses the served extensions route for packaged builtin git icons without a static dir',
    expected: '/extensions/builtin.git/icons/dark/status-deleted.svg',
    platform: 2,
    uri: 'file:///usr/lib/lvce/resources/app/extensions/builtin.git',
  },
  {
    description: 'uses the served extensions route for packaged remote builtin git icons without a static dir',
    expected: '/extensions/builtin.git/icons/dark/status-deleted.svg',
    platform: 3,
    uri: 'http://localhost:3000/remote/usr/lib/lvce/resources/app/extensions/builtin.git',
  },
  {
    description: 'keeps the remote route for builtin git icons outside resources/app',
    expected: '/remote/usr/lib/lvce/extensions/builtin.git/icons/dark/status-deleted.svg',
    platform: 2,
    uri: 'file:///usr/lib/lvce/extensions/builtin.git',
  },
])(
  'getIconDefinitions $description',
  async (testCase: Readonly<{ description: string; expected: string; platform: number; uri: string }>): Promise<void> => {
    const { expected, platform, uri } = testCase
    ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
          {
            id: 'builtin.git',
            'source-control-icons': ['./icons/dark/status-deleted.svg'],
            uri,
          },
        ],
      }),
    )

    const result = await SourceControl.getIconDefinitions(['git'], '/assets', platform, '')
    expect(result).toStrictEqual([expected])
  },
)

test('getIconDefinitions should use the asset dir for packaged builtin git icons', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['./icons/dark/status-modified.svg'],
          uri: 'file:///usr/lib/lvce/resources/app/static/abc123/extensions/builtin.git',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/abc123', 2, '')
  expect(result).toStrictEqual(['/abc123/extensions/builtin.git/icons/dark/status-modified.svg'])
})

test('getIconDefinitions should use the asset dir for packaged remote builtin git icons', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['./icons/dark/status-untracked.svg'],
          uri: 'http://localhost:3000/remote/usr/lib/lvce/resources/app/static/abc123/extensions/builtin.git',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/abc123', 3, '')
  expect(result).toStrictEqual(['/abc123/extensions/builtin.git/icons/dark/status-untracked.svg'])
})

test('getIconDefinitions should not shorten icons outside the packaged asset dir', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['./icons/dark/status-modified.svg'],
          uri: 'file:///tmp/abc123/extensions/builtin.git',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/abc123', 2, '')
  expect(result).toStrictEqual(['/remote/tmp/abc123/extensions/builtin.git/icons/dark/status-modified.svg'])
})

test('getIconDefinitions should not shorten icons that escape the packaged extension', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['../outside.svg'],
          uri: 'file:///usr/lib/lvce/resources/app/static/abc123/extensions/builtin.git',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/abc123', 2, '')
  expect(result).toStrictEqual(['/remote/usr/lib/lvce/resources/app/static/abc123/extensions/outside.svg'])
})

test('getIconDefinitions should normalize remote icon urls before converting them', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          id: 'builtin.git',
          'source-control-icons': ['./icons/dark/status-untracked.svg'],
          uri: 'http://localhost:3000/remote/home/user/source-control-provider',
        },
      ],
    }),
  )

  const result = await SourceControl.getIconDefinitions(['git'], '/assets', 3, '')
  expect(result).toStrictEqual(['/remote/localhost:3000/remote/home/user/source-control-provider/icons/dark/status-untracked.svg'])
})

test('getIconDefinitions should return empty array on error', async (): Promise<void> => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => {
        throw new Error('test error')
      },
    }),
  )

  const result = await SourceControl.getIconDefinitions(['provider1'], '/assets', 1, '')
  expect(result).toStrictEqual([])
})

test.each([undefined, null, false, 'unsupported', {}, { showGenerateCommitMessageButton: 'false' }, { showGenerateCommitMessageButton: true }])(
  'getShowGenerateCommitMessageButton defaults to visible for %j',
  async (features: unknown): Promise<void> => {
    using extensionRpc = ExtensionHost.registerMockRpc({
      'ExtensionHostSourceControl.getFeatures': async (): Promise<unknown> => features,
    })
    using parentRpc = ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.activateByEvent': async (): Promise<void> => {},
      }),
    )

    expect(await SourceControl.getShowGenerateCommitMessageButton('git', '/assets', 1, '')).toBe(true)
    expect(extensionRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getFeatures', 'git']])
    expect(parentRpc.invocations).toHaveLength(2)
  },
)

test('getBadgeCount falls back to changed files and continues summing providers', async (): Promise<void> => {
  using extensionRpc = ExtensionHost.registerMockRpc({
    'ExtensionHost.sourceControlGetChangedFiles': async (): Promise<readonly string[]> => ['a.ts', 'b.ts'],
    'ExtensionHostSourceControl.getBadgeCount': async (providerId: string): Promise<number> => {
      if (providerId === 'legacy') {
        throw new Error('badge count unsupported')
      }
      return 3
    },
  })
  using parentRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  expect(await SourceControl.getBadgeCount(['legacy', 'git'], '/assets', 1, '')).toBe(5)
  expect(extensionRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getBadgeCount', 'legacy'],
    ['ExtensionHost.sourceControlGetChangedFiles', 'legacy'],
    ['ExtensionHostSourceControl.getBadgeCount', 'git'],
  ])
  expect(parentRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'none'],
    ['Extensions.invokeForApplication', '', 'ExtensionHostSourceControl.getBadgeCount', 'legacy'],
    ['Extensions.invokeForApplication', '', 'ExtensionHost.sourceControlGetChangedFiles', 'legacy'],
    ['Extensions.invokeForApplication', '', 'ExtensionHostSourceControl.getBadgeCount', 'git'],
  ])
})

test('getBadgeCount treats an unavailable provider as zero and continues', async (): Promise<void> => {
  using extensionRpc = ExtensionHost.registerMockRpc({
    'ExtensionHost.sourceControlGetChangedFiles': async (): Promise<never> => {
      throw new Error('provider unavailable')
    },
    'ExtensionHostSourceControl.getBadgeCount': async (providerId: string): Promise<number> => {
      if (providerId === 'unavailable') {
        throw new Error('provider unavailable')
      }
      return 4
    },
  })
  using parentRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  expect(await SourceControl.getBadgeCount(['unavailable', 'git'], '/assets', 1, '')).toBe(4)
  expect(extensionRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getBadgeCount', 'unavailable'],
    ['ExtensionHost.sourceControlGetChangedFiles', 'unavailable'],
    ['ExtensionHostSourceControl.getBadgeCount', 'git'],
  ])
  expect(parentRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'none'],
    ['Extensions.invokeForApplication', '', 'ExtensionHostSourceControl.getBadgeCount', 'unavailable'],
    ['Extensions.invokeForApplication', '', 'ExtensionHost.sourceControlGetChangedFiles', 'unavailable'],
    ['Extensions.invokeForApplication', '', 'ExtensionHostSourceControl.getBadgeCount', 'git'],
  ])
})

test('getBadgeCount without providers performs no RPC calls', async (): Promise<void> => {
  using extensionRpc = ExtensionHost.registerMockRpc({})
  using parentRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting({}))

  expect(await SourceControl.getBadgeCount([], '/assets', 1, '')).toBe(0)
  expect(extensionRpc.invocations).toStrictEqual([])
  expect(parentRpc.invocations).toStrictEqual([])
})

test('loads browser icon assets for a Node extension enabled by the remote workspace', async () => {
  using _rpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async () => [
        {
          compatibility: { web: false },
          id: 'builtin.git',
          'source-control-icons': ['icons/status-added.svg'],
          uri: 'https://static.example/lvce-editor/hash/extensions/builtin.git',
        },
      ],
    }),
  )
  await expect(SourceControl.getIconDefinitions(['git'], '/lvce-editor/hash', PlatformType.Web, '')).resolves.toStrictEqual([
    'https://static.example/lvce-editor/hash/extensions/builtin.git/icons/status-added.svg',
  ])
})

test('resolves static extension paths against the frontend origin and preserves its Pages prefix', async () => {
  const location = Object.getOwnPropertyDescriptor(globalThis, 'location')
  Object.defineProperty(globalThis, 'location', { configurable: true, value: { origin: 'https://static.example' } })
  try {
    using _rpc = ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.getAllExtensions': async () => [
          {
            compatibility: { web: false },
            id: 'builtin.git',
            path: '/lvce-editor/hash/extensions/builtin.git',
            'source-control-icons': ['icons/status-added.svg'],
          },
        ],
      }),
    )
    await expect(SourceControl.getIconDefinitions(['git'], '/lvce-editor/hash', PlatformType.Web, '')).resolves.toStrictEqual([
      'https://static.example/lvce-editor/hash/extensions/builtin.git/icons/status-added.svg',
    ])
  } finally {
    if (location) Object.defineProperty(globalThis, 'location', location)
    else delete (globalThis as { location?: unknown }).location
  }
})

test.each([
  { metadata: {}, platform: PlatformType.Web },
  { metadata: { uri: '' }, platform: PlatformType.Web },
  { metadata: { path: 42 }, platform: PlatformType.Web },
  { metadata: { path: 'http://[' }, platform: PlatformType.Web },
  { metadata: { path: '/extensions/git' }, platform: PlatformType.Electron },
] as const)('ignores missing or invalid extension locations: %j', async ({ metadata, platform }) => {
  const location = Object.getOwnPropertyDescriptor(globalThis, 'location')
  Object.defineProperty(globalThis, 'location', { configurable: true, value: { origin: 'https://static.example' } })
  try {
    using _rpc = ExtensionManagementWorker.registerMockRpc(
      withApplicationRouting({
        'Extensions.getAllExtensions': async () => [{ id: 'builtin.git', 'source-control-icons': ['icon.svg'], ...metadata }],
      }),
    )
    await expect(SourceControl.getIconDefinitions(['git'], '/assets', platform, '')).resolves.toStrictEqual([])
  } finally {
    if (location) Object.defineProperty(globalThis, 'location', location)
    else delete (globalThis as { location?: unknown }).location
  }
})

test('getBadgeCount ignores invalid provider badge counts', async (): Promise<void> => {
  const badgeCounts: Readonly<Record<string, unknown>> = { a: 'abc', b: -1, c: NaN, d: 2.7, e: 3 }
  ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getBadgeCount': async (providerId: string): Promise<unknown> => badgeCounts[providerId],
  })
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  const result = await SourceControl.getBadgeCount(['a', 'b', 'c', 'd', 'e'], '/test-asset-dir', 1, '')
  expect(result).toBe(5)
})

test('getBadgeCount falls back to zero when the changed files are invalid', async (): Promise<void> => {
  ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getBadgeCount': async (): Promise<never> => {
      throw new Error('not supported')
    },
    'ExtensionHostSourceControl.getChangedFiles': async (): Promise<null> => null,
  })
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  const result = await SourceControl.getBadgeCount(['provider'], '/test-asset-dir', 1, '')
  expect(result).toBe(0)
})

test('provider metadata falls back to defaults when a provider never answers', async (): Promise<void> => {
  jest.useFakeTimers()
  const never = async (): Promise<never> => new Promise(() => {})
  ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getBadgeCount': never,
    'ExtensionHostSourceControl.getChangedFiles': never,
    'ExtensionHostSourceControl.getCurrentBranch': never,
    'ExtensionHostSourceControl.getDefaultCommitMessage': never,
    'ExtensionHostSourceControl.getFeatures': never,
    'ExtensionHostSourceControl.getProgress': never,
  })
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  const results = Promise.all([
    SourceControl.getBadgeCount(['provider'], '/test-asset-dir', 1, ''),
    SourceControl.getCurrentBranch(['provider'], '/test/root', '/test-asset-dir', 1, ''),
    SourceControl.getDefaultCommitMessage(['provider'], '/test/root', '/test-asset-dir', 1, ''),
    SourceControl.getShowGenerateCommitMessageButton('provider', '/test-asset-dir', 1, ''),
    SourceControl.getProgress(['provider'], '/test-asset-dir', 1, ''),
  ])
  await jest.advanceTimersByTimeAsync(10_000)
  expect(await results).toStrictEqual([0, '', '', true, false])
})
