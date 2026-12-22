import { expect, test } from '@jest/globals'
import { PlatformType } from '@lvce-editor/constants'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { requestSourceActions } from '../src/parts/RequestSourceActions/RequestSourceActions.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('requestSourceActions', async () => {
  const mockExtensions = [
    {
      'source-control-actions': {
        action1: [{ command: 'command1', label: 'label1' }],
        action2: [{ command: 'command2', label: 'label2' }],
      },
    },
    {
      'source-control-actions': {
        action3: [{ command: 'command3', label: 'label3' }],
      },
    },
  ]
  const commandMap = {
    'Extensions.getAllExtensions': async (): Promise<typeof mockExtensions> => mockExtensions,
  }
  using mockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))

  const result = await requestSourceActions('/assets', PlatformType.Electron, '')

  expect({ ...result }).toStrictEqual({
    action1: [{ command: 'command1', label: 'label1' }],
    action2: [{ command: 'command2', label: 'label2' }],
    action3: [{ command: 'command3', label: 'label3' }],
  })
  expect(mockRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '/assets', PlatformType.Electron],
  ])
})

test('requestSourceActions preserves remote extension contributions selected by extension management', async () => {
  const mockExtensions = [
    {
      compatibility: {
        web: false,
      },
      'source-control-actions': {
        action1: [{ command: 'command1', label: 'label1' }],
      },
    },
  ]
  const commandMap = {
    'Extensions.getAllExtensions': async (): Promise<typeof mockExtensions> => mockExtensions,
  }
  using mockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(commandMap))

  const result = await requestSourceActions('', PlatformType.Web, '')

  expect({ ...result }).toStrictEqual({ action1: [{ command: 'command1', label: 'label1' }] })
  expect(mockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '', PlatformType.Web]])
})

test('combines contributions to the same group and ignores malformed actions', async () => {
  using _rpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        { 'source-control-actions': { 'working-tree-item': [{ command: 'one.stage', label: 'Stage' }] } },
        {
          'source-control-actions': {
            invalid: 'bad',
            'working-tree-item': [null, { command: 'two.ignore', label: 'Ignore' }, { label: 'Missing command' }],
          },
        },
      ],
    }),
  )
  expect({ ...(await requestSourceActions('', PlatformType.Web, '')) }).toStrictEqual({
    'working-tree-item': [
      { command: 'one.stage', label: 'Stage' },
      { command: 'two.ignore', label: 'Ignore' },
    ],
  })
})
