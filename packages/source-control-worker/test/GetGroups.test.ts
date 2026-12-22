import { expect, test } from '@jest/globals'
import { ExtensionHost, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { getGroups } from '../src/parts/GetGroups/GetGroups.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('getGroups - aggregates groups from multiple providers', async (): Promise<void> => {
  const activationCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  const activationMockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(activationCommandMap))

  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getGroups': async (): Promise<Array<{ id: string; items: readonly unknown[]; label: string }>> => [
      { id: 'group1', items: [], label: 'Group 1' },
      { id: 'group2', items: [{ file: '/test-root/a.txt' }], label: 'Group 2' },
    ],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const result = await getGroups(['provider1', 'provider2'], '/test-root', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual({
    allGroups: [
      { id: 'group1', items: [], label: 'Group 1' },
      { id: 'group2', items: [{ file: '/test-root/a.txt' }], label: 'Group 2' },
      { id: 'group1', items: [], label: 'Group 1' },
      { id: 'group2', items: [{ file: '/test-root/a.txt' }], label: 'Group 2' },
    ],
    gitRoot: '',
    groupsRequestId: expect.any(Number),
  })
  expect(activationMockRpc.invocations.length).toBeGreaterThan(0)
  expect(extensionHostMockRpc.invocations.length).toBeGreaterThan(0)
})

test('getGroups - empty providers', async (): Promise<void> => {
  const activationCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  const activationMockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(activationCommandMap))

  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getGroups': async (): Promise<never[]> => [],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const result = await getGroups([], '/test-root', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual({
    allGroups: [],
    gitRoot: '',
    groupsRequestId: expect.any(Number),
  })
  expect(activationMockRpc.invocations).toStrictEqual([])
  expect(extensionHostMockRpc.invocations).toStrictEqual([])
})

test('getGroups - single provider', async (): Promise<void> => {
  const activationCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  const activationMockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(activationCommandMap))

  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getGroups': async (): Promise<never[]> => [],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const result = await getGroups(['provider1'], '/test-root', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual({
    allGroups: [],
    gitRoot: '',
    groupsRequestId: expect.any(Number),
  })
  expect(activationMockRpc.invocations.length).toBeGreaterThan(0)
  expect(extensionHostMockRpc.invocations.length).toBeGreaterThan(0)
})

test('getGroups - multiple providers', async (): Promise<void> => {
  const activationCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  const activationMockRpc = ExtensionManagementWorker.registerMockRpc(withApplicationRouting(activationCommandMap))

  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.getGroups': async (): Promise<never[]> => [],
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const result = await getGroups(['provider1', 'provider2'], '/test-root', '/test-asset-dir', 1, '')
  expect(result).toStrictEqual({
    allGroups: [],
    gitRoot: '',
    groupsRequestId: expect.any(Number),
  })
  expect(activationMockRpc.invocations.length).toBeGreaterThan(0)
  expect(extensionHostMockRpc.invocations.length).toBeGreaterThan(0)
})

test('getGroups - rejects a provider result that is not an array', async (): Promise<void> => {
  using _activationMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  using _extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getGroups': async (): Promise<null> => null,
  })

  await expect(getGroups(['provider1'], '/test-root', '/test-asset-dir', 1, '')).rejects.toThrow(
    new TypeError('Source control provider provider1 returned invalid groups'),
  )
})

test('getGroups - newer requests have larger request ids', async (): Promise<void> => {
  using _activationMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  using _extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getGroups': async (): Promise<never[]> => [],
  })

  const first = await getGroups(['provider1'], '/test-root', '/test-asset-dir', 1, '')
  const second = await getGroups(['provider1'], '/test-root', '/test-asset-dir', 1, '')
  expect(second.groupsRequestId).toBeGreaterThan(first.groupsRequestId)
})

test('getGroups - keeps groups of other providers when one provider fails', async (): Promise<void> => {
  using _activationMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  using _extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getGroups': async (providerId: string): Promise<readonly unknown[]> => {
      if (providerId === 'broken') {
        throw new Error('provider failed')
      }
      return [{ id: 'changes', items: [{ file: 'a.txt' }], label: 'Changes' }]
    },
  })

  const result = await getGroups(['broken', 'healthy'], '/test-root', '/test-asset-dir', 1, '')
  expect(result.allGroups).toStrictEqual([{ id: 'changes', items: [{ file: 'a.txt' }], label: 'Changes' }])
})

test('getGroups - rejects when every provider fails', async (): Promise<void> => {
  using _activationMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  using _extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getGroups': async (providerId: string): Promise<never> => {
      throw new Error(`${providerId} failed`)
    },
  })

  await expect(getGroups(['first', 'second'], '/test-root', '/test-asset-dir', 1, '')).rejects.toThrow('first failed')
})
