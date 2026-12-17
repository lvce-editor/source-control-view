import * as Assert from '@lvce-editor/assert'
import * as ApplicationExtensionRpc from '../ApplicationExtensionRpc/ApplicationExtensionRpc.ts'

// Activations are memoized per (applicationId, event). The stored promise is shared by
// concurrent callers, and a rejected activation is evicted so that a later call retries it.
const activations = new Map<string, Promise<void>>()

const getActivationKey = (applicationId: string, event: string): string => JSON.stringify([applicationId, event])

export const clearActivatedEvents = (): void => {
  activations.clear()
}

export const activateByEvent = (event: string, assetDir: string, platform: number, applicationId: string): Promise<void> => {
  Assert.string(event)
  Assert.string(assetDir)
  Assert.number(platform)
  const key = getActivationKey(applicationId, event)
  const existing = activations.get(key)
  if (existing) {
    return existing
  }
  const activation = activate(key, event, applicationId)
  activations.set(key, activation)
  return activation
}

const activate = async (key: string, event: string, applicationId: string): Promise<void> => {
  try {
    await ApplicationExtensionRpc.invoke<void>(applicationId, 'Extensions.activateByEvent', event)
  } catch (error) {
    activations.delete(key)
    throw error
  }
}
