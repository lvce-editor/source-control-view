import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as ApplicationRpc from '../src/parts/ApplicationRpc/ApplicationRpc.ts'

test('invoke - routes through the application when an id is given', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Application.execute': async (): Promise<string> => 'result',
  })
  expect(await ApplicationRpc.invoke('app-1', 'Test.method', 1)).toBe('result')
  expect(mockRpc.invocations).toStrictEqual([['Application.execute', 'app-1', 'Test.method', 1]])
})

test('invoke - calls the renderer worker directly without an application id', async (): Promise<void> => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Test.method': async (): Promise<string> => 'result',
  })
  expect(await ApplicationRpc.invoke(undefined, 'Test.method', 1)).toBe('result')
  expect(mockRpc.invocations).toStrictEqual([['Test.method', 1]])
})
