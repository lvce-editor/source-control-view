import * as Preferences from '../Preferences/Preferences.ts'

// Optional provider metadata such as the badge count or the current branch must not
// keep the source control view loading when an extension never answers.
const defaultProviderMetadataTimeout = 5000

export const getProviderMetadataTimeout = async (): Promise<number> => {
  try {
    const timeout = await Preferences.get<unknown>('sourceControl.providerMetadataTimeout')
    if (typeof timeout === 'number' && Number.isFinite(timeout) && timeout > 0) {
      return timeout
    }
  } catch {
    // use the default timeout
  }
  return defaultProviderMetadataTimeout
}

export const withTimeout = async <T>(promise: Readonly<Promise<T>>, timeout: number): Promise<T> => {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error(`Source control provider did not respond within ${timeout}ms`))
    }, timeout)
  })
  try {
    return await Promise.race([promise, timeoutPromise])
  } finally {
    clearTimeout(timeoutHandle)
  }
}

export const withProviderMetadataTimeout = async <T>(promise: Readonly<Promise<T>>): Promise<T> => {
  const timeout = await getProviderMetadataTimeout()
  return withTimeout(promise, timeout)
}
