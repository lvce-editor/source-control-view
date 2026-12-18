import { beforeEach, expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getProviderMetadataTimeout, withTimeout } from '../src/parts/WithTimeout/WithTimeout.ts'

beforeEach(() => {
  RendererWorker.registerMockRpc({})
})

test('withTimeout - resolves with the value', async (): Promise<void> => {
  await expect(withTimeout(Promise.resolve(1), 1000)).resolves.toBe(1)
})

test('withTimeout - rejects with the original error', async (): Promise<void> => {
  const error = new Error('provider failed')
  await expect(withTimeout(Promise.reject(error), 1000)).rejects.toBe(error)
})

test('withTimeout - rejects when the provider never answers', async (): Promise<void> => {
  const never = new Promise<never>(() => {})
  await expect(withTimeout(never, 1)).rejects.toThrow(new Error('Source control provider did not respond within 1ms'))
})

test('getProviderMetadataTimeout - uses the preference', async (): Promise<void> => {
  RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<number> => 100,
  })
  await expect(getProviderMetadataTimeout()).resolves.toBe(100)
})

test('getProviderMetadataTimeout - ignores invalid preferences', async (): Promise<void> => {
  RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<number> => -1,
  })
  await expect(getProviderMetadataTimeout()).resolves.toBe(5000)
})

test('getProviderMetadataTimeout - uses the default when preferences are unavailable', async (): Promise<void> => {
  await expect(getProviderMetadataTimeout()).resolves.toBe(5000)
})
