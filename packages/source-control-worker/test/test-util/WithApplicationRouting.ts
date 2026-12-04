import { expect } from '@jest/globals'
import { ExtensionHost } from '@lvce-editor/rpc-registry'

// Model extension management dispatching a call to the application's extension host.
export const withApplicationRouting = (
  commandMap: Readonly<Record<string, (...args: readonly never[]) => unknown>>,
): Readonly<Record<string, (...args: readonly never[]) => unknown>> => ({
  'Extensions.invokeForApplication': async (applicationId: string, method: string, ...args: readonly unknown[]): Promise<unknown> => {
    expect(applicationId).toBe('')
    if (Object.hasOwn(commandMap, method)) {
      const command = commandMap[method] as (...params: readonly unknown[]) => unknown
      return command(...args)
    }
    return ExtensionHost.invoke(method, ...args)
  },
  ...commandMap,
})

export const withRendererApplicationRouting = (
  commandMap: Readonly<Record<string, (...args: readonly never[]) => unknown>>,
): Readonly<Record<string, (...args: readonly never[]) => unknown>> => ({
  'Application.execute': async (applicationId: string, method: string, ...args: readonly unknown[]): Promise<unknown> => {
    expect(applicationId).toBe('')
    const command = commandMap[method] as (...params: readonly unknown[]) => unknown
    return command(...args)
  },
  ...commandMap,
})
