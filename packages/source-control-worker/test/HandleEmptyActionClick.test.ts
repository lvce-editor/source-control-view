import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleEmptyActionClick } from '../src/parts/HandleEmptyActionClick/HandleEmptyActionClick.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

const command = 'scm.init'
const workspaceUri = 'file:///workspace'
const state = {
  ...createDefaultState(),
  emptyActions: [{ command, label: 'Initialize Repository' }],
  workspaceUri,
}

test('activates the contributed command with the workspace URI and reloads the view', async () => {
  using rpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'ExtensionHostSourceControl.getEnabledProviderIds': async (): Promise<readonly string[]> => [],
      'Extensions.activateByEvent': async (): Promise<void> => {},
      'Extensions.executeCommand': async (): Promise<void> => {},
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [],
    }),
  )
  using _renderer = RendererWorker.registerMockRpc({
    'Preferences.get': async (): Promise<boolean> => false,
  })

  const result = await handleEmptyActionClick(state, command)

  expect(rpc.invocations.slice(0, 3)).toStrictEqual([
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onCommand:scm.init'],
    ['Extensions.invokeForApplication', '', 'Extensions.executeCommand', command, { uri: workspaceUri }],
    ['Extensions.invokeForApplication', '', 'Extensions.activateByEvent', 'onSourceControl:file'],
  ])
  expect(result.emptyActions).toStrictEqual([])
})

test('ignores stale clicks when the action is unavailable', async () => {
  using rpc = ExtensionManagementWorker.registerMockRpc({})
  const loading = { ...state, loading: true }
  const closed = { ...state, workspaceUri: '' }

  expect(await handleEmptyActionClick(loading, command)).toBe(loading)
  expect(await handleEmptyActionClick(closed, command)).toBe(closed)
  expect(await handleEmptyActionClick(state, 'scm.other')).toBe(state)
  expect(rpc.invocations).toStrictEqual([])
})
