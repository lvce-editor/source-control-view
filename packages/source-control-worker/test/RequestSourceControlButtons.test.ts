import { expect, test } from '@jest/globals'
import { PlatformType } from '@lvce-editor/constants'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { requestSourceControlButtons } from '../src/parts/RequestSourceControlButtons/RequestSourceControlButtons.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('requestSourceControlButtons', async () => {
  const mockExtensions = [
    {
      'source-control-buttons': [
        {
          command: 'git.commitAndSync',
          icon: 'Check',
          id: 'git.commitAndSync',
          label: 'Commit & Sync',
        },
      ],
    },
    {
      'source-control-buttons': [
        {
          command: 'test.command',
          icon: 'Check',
          id: 'test.command',
          label: 'Test',
        },
      ],
    },
  ]
  const commandMap = {
    'Extensions.getAllExtensions': async (): Promise<typeof mockExtensions> => mockExtensions,
  }
  using mockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))

  const result = await requestSourceControlButtons('', 0, '')

  expect(result).toStrictEqual([
    {
      command: 'git.commitAndSync',
      icon: 'Check',
      id: 'git.commitAndSync',
      label: 'Commit & Sync',
    },
    {
      command: 'test.command',
      icon: 'Check',
      id: 'test.command',
      label: 'Test',
    },
  ])
  expect(mockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', 0]])
})

test('requestSourceControlButtons preserves remote extension contributions selected by extension management', async () => {
  const mockExtensions = [
    {
      compatibility: {
        web: false,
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
    'Extensions.getAllExtensions': async (): Promise<typeof mockExtensions> => mockExtensions,
  }
  using mockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))

  const result = await requestSourceControlButtons('', PlatformType.Web, '')

  expect(result).toStrictEqual(mockExtensions[0]['source-control-buttons'])
  expect(mockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', PlatformType.Web]])
})

test('requestSourceControlButtons preserves web-incompatible extensions in electron', async () => {
  const mockExtensions = [
    {
      compatibility: {
        web: false,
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
    'Extensions.getAllExtensions': async (): Promise<typeof mockExtensions> => mockExtensions,
  }
  using mockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))

  const result = await requestSourceControlButtons('', PlatformType.Electron, '')

  expect(result).toHaveLength(1)
  expect(result[0].label).toBe('Commit & Sync')
  expect(mockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', PlatformType.Electron]])
})

test('requestSourceControlButtons ignores invalid contributions', async () => {
  const validButton = { command: 'test.commit', icon: 'Check', id: 'test.commit', label: 'Commit' }
  const mockExtensions = [
    null,
    { 'source-control-buttons': 'not-an-array' },
    {
      'source-control-buttons': [
        null,
        1,
        'button',
        { label: 'Missing Command' },
        { command: 42, label: 'Invalid Command' },
        { command: 'test.noLabel' },
        { command: 'test.invalidIcon', icon: { path: 'icon.svg' }, label: 'Invalid Icon' },
        validButton,
      ],
    },
  ]
  using _mockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<typeof mockExtensions> => mockExtensions,
    }),
  )

  const result = await requestSourceControlButtons('', 0, '')

  expect(result).toStrictEqual([validButton])
})
