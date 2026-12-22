import { beforeEach, expect, test } from '@jest/globals'
import { ExtensionHost, ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { activateByEvent, clearActivatedEvents } from '../src/parts/ActivateByEvent/ActivateByEvent.ts'
import { executeProvider } from '../src/parts/ExecuteProvider/ExecuteProvider.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

beforeEach((): void => {
  clearActivatedEvents()
})

test('activation uses extension management without a renderer round trip', async (): Promise<void> => {
  using rendererRpc = RendererWorker.registerMockRpc({})
  using activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  await activateByEvent('onSourceControl:file', '/assets', 2, '')

  expect(activationRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file']])
  expect(rendererRpc.invocations).toStrictEqual([])
})

test('provider execution waits for extension activation', async (): Promise<void> => {
  let activated = false
  using _activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {
        await Promise.resolve()
        activated = true
      },
    }),
  )
  using _providerRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.getGroups': async (): Promise<string[]> => {
      expect(activated).toBe(true)
      return ['group']
    },
  })

  await expect(
    executeProvider({
      applicationId: '',
      assetDir: '/assets',
      event: 'none',
      method: 'ExtensionHostSourceControl.getGroups',
      params: ['git'],
      platform: 2,
    }),
  ).resolves.toStrictEqual(['group'])
})

test('activation transport failures prevent provider execution', async (): Promise<void> => {
  using _activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<never> => {
        throw new Error('activation failed')
      },
    }),
  )
  using providerRpc = ExtensionHost.registerMockRpc({})

  await expect(
    executeProvider({
      applicationId: '',
      assetDir: '/assets',
      event: 'none',
      method: 'ExtensionHostSourceControl.getGroups',
      params: ['git'],
      platform: 2,
    }),
  ).rejects.toThrow('activation failed')
  expect(providerRpc.invocations).toStrictEqual([])
})

test('repeated activation of the same event and application sends one request', async (): Promise<void> => {
  using activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  await activateByEvent('onSourceControl:file', '/assets', 2, '')
  await activateByEvent('onSourceControl:file', '/assets', 2, '')

  expect(activationRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file']])
})

test('concurrent activation of the same event shares one request', async (): Promise<void> => {
  const pending = Promise.withResolvers<void>()
  using activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': (): Promise<void> => pending.promise,
    }),
  )

  const first = activateByEvent('onSourceControl:file', '/assets', 2, '')
  const second = activateByEvent('onSourceControl:file', '/assets', 2, '')
  pending.resolve()
  await Promise.all([first, second])

  expect(activationRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file']])
})

test('the same event for another application is activated separately', async (): Promise<void> => {
  using activationRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': async (): Promise<void> => {},
  })

  await activateByEvent('onSourceControl:file', '/assets', 2, 'source')
  await activateByEvent('onSourceControl:file', '/assets', 2, 'preview')

  expect(activationRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', 'source', 'Extensions.activateByEvent', 'onSourceControl:file'],
    ['Extensions.invokeForApplication', 'preview', 'Extensions.activateByEvent', 'onSourceControl:file'],
  ])
})

test('a different event is activated separately', async (): Promise<void> => {
  using activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )

  await activateByEvent('onSourceControl:file', '/assets', 2, '')
  await activateByEvent('onCommand:git.commitAndSync', '/assets', 2, '')

  expect(activationRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file'],
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onCommand:git.commitAndSync'],
  ])
})

test('a failed activation is retried by the next call', async (): Promise<void> => {
  let attempts = 0
  using activationRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {
        attempts++
        if (attempts === 1) {
          throw new Error('activation failed')
        }
      },
    }),
  )

  await expect(activateByEvent('onSourceControl:file', '/assets', 2, '')).rejects.toThrow('activation failed')
  await activateByEvent('onSourceControl:file', '/assets', 2, '')

  expect(activationRpc.invocations).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file'],
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file'],
  ])
})
