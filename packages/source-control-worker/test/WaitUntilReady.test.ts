import { beforeEach, expect, test } from '@jest/globals'
import { ExtensionHost, ExtensionManagementWorker, IconThemeWorker, RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import * as SourceControlStates from '../src/parts/SourceControlStates/SourceControlStates.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

beforeEach(() => {
  SourceControlStates.clear()
})

const registerProviders = (getEnabledProviderIds: () => Promise<readonly string[]>): void => {
  const mockCommandMap = {
    'ExtensionHostSourceControl.getEnabledProviderIds': getEnabledProviderIds,
    'ExtensionHostSourceControl.getGroups': async (): Promise<readonly unknown[]> => [
      { id: 'working-tree', items: [{ file: 'a.css', icon: 0, iconTitle: '', type: 8 }], label: 'Changes' },
    ],
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
    'Preferences.get': async (): Promise<boolean> => false,
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 30,
  }
  ExtensionHost.registerMockRpc(mockCommandMap)
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(mockCommandMap))
  IconThemeWorker.registerMockRpc(mockCommandMap)
  RendererWorker.registerMockRpc(mockCommandMap)
  TextMeasurementWorker.registerMockRpc(mockCommandMap)
}

const create = (uid: number): void => {
  commandMap['SourceControl.create2'](uid, '', 0, 0, 200, 400, '/test/workspace', 0, '', '')
}

const observe = (promise: Readonly<Promise<void>>): { settled: boolean } => {
  const result = { settled: false }
  const run = async (): Promise<void> => {
    await promise
    result.settled = true
  }
  void run()
  return result
}

test('waits for a load that has not started yet and for its providers', async () => {
  const started = Promise.withResolvers<void>()
  const providers = Promise.withResolvers<readonly string[]>()
  registerProviders(async () => {
    started.resolve()
    return providers.promise
  })
  create(1)
  const ready = commandMap['SourceControl.waitUntilReady'](1)
  const result = observe(ready)
  const pending = commandMap['SourceControl.loadContent'](1, undefined)
  await started.promise
  expect(result.settled).toBe(false)
  providers.resolve(['test'])
  await ready
  const { newState } = SourceControlStates.get(1)
  expect(newState).toMatchObject({ enabledProviderIds: ['test'], loading: false })
  expect(newState.items).toHaveLength(2)
  await pending
})

test('resolves immediately when the view is already loaded', async () => {
  registerProviders(async () => [])
  create(2)
  await commandMap['SourceControl.loadContent'](2, undefined)
  await commandMap['SourceControl.waitUntilReady'](2)
  expect(SourceControlStates.get(2).newState.loading).toBe(false)
})

test('resolves without providers', async () => {
  registerProviders(async () => [])
  create(3)
  const ready = commandMap['SourceControl.waitUntilReady'](3)
  await commandMap['SourceControl.loadContent'](3, undefined)
  await ready
  expect(SourceControlStates.get(3).newState).toMatchObject({ enabledProviderIds: [], loading: false })
})

test('resolves when a provider fails', async () => {
  registerProviders(async () => {
    throw new Error('provider failed')
  })
  create(4)
  const ready = commandMap['SourceControl.waitUntilReady'](4)
  await commandMap['SourceControl.loadContent'](4, undefined)
  await ready
  expect(SourceControlStates.get(4).newState.loading).toBe(false)
})

test('waits for every pending reload of a loaded view', async () => {
  registerProviders(async () => [])
  create(5)
  create(8)
  await commandMap['SourceControl.loadContent'](5, undefined)
  const providers = [Promise.withResolvers<readonly string[]>(), Promise.withResolvers<readonly string[]>()]
  const started = [Promise.withResolvers<void>(), Promise.withResolvers<void>()]
  let calls = 0
  registerProviders(async () => {
    const index = calls++
    started[index].resolve()
    return providers[index].promise
  })
  const firstLoad = commandMap['SourceControl.loadContent'](5, undefined)
  await started[0].promise
  const secondLoad = commandMap['SourceControl.loadContent'](5, undefined)
  await started[1].promise
  const ready = commandMap['SourceControl.waitUntilReady'](5)
  const result = observe(ready)
  providers[0].resolve([])
  await firstLoad
  // Loading another view gives a wrongly notified waiter enough time to settle.
  registerProviders(async () => [])
  await commandMap['SourceControl.loadContent'](8, undefined)
  expect(result.settled).toBe(false)
  providers[1].resolve([])
  await secondLoad
  await ready
  expect(SourceControlStates.get(5).newState.loading).toBe(false)
})

test('resolves every waiter when the view is disposed while loading', async () => {
  create(6)
  const waiters = [commandMap['SourceControl.waitUntilReady'](6), commandMap['SourceControl.waitUntilReady'](6)]
  commandMap['SourceControl.dispose'](6)
  await expect(Promise.all(waiters)).resolves.toStrictEqual([undefined, undefined])
})

test('resolves for an unknown view', async () => {
  await expect(commandMap['SourceControl.waitUntilReady'](7)).resolves.toBeUndefined()
})
