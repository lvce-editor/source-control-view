import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { showWarningNotification } from '../src/parts/ShowWarningNotification/ShowWarningNotification.ts'

test('routes the warning through the owning application', async () => {
  using rpc = RendererWorker.registerMockRpc({ 'Application.execute': async (): Promise<void> => {} })
  await showWarningNotification('message', 'preview')
  expect(rpc.invocations).toStrictEqual([['Application.execute', 'preview', 'Notification.create', 'warning', 'message']])
})

test('shows the warning directly without an application id', async () => {
  using rpc = RendererWorker.registerMockRpc({ 'Notification.create': async (): Promise<void> => {} })
  await showWarningNotification('message', undefined)
  expect(rpc.invocations).toStrictEqual([['Notification.create', 'warning', 'message']])
})
