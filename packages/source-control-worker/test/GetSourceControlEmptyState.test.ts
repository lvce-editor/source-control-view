import { expect, test } from '@jest/globals'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { getSourceControlEmptyState } from '../src/parts/GetSourceControlEmptyState/GetSourceControlEmptyState.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('returns installed message when no source control extension is installed', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [{ id: 'builtin.theme' }],
    }),
  )

  const result = await getSourceControlEmptyState('/workspace', '/test-assets', 1, '')

  expect(result.message).toBe('No source control extensions are installed.')
  expect(mockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', '', 'Extensions.getAllExtensions', '/test-assets', 1]])
})

test('returns disabled message when all source control extensions are disabled', async () => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          activation: ['onSourceControl:file'],
          disabled: true,
          id: 'builtin.git',
        },
        {
          disabled: true,
          id: 'builtin.other-source-control',
          sourceControl: {
            scheme: 'other',
          },
        },
      ],
    }),
  )

  const result = await getSourceControlEmptyState('/workspace', '/test-assets', 1, '')

  expect(result.message).toBe('All installed source control extensions are disabled.')
})

test('returns workspace message when an enabled source control extension is installed', async () => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => [
        {
          activation: ['onSourceControl:file'],
          id: 'builtin.git',
        },
      ],
    }),
  )

  const result = await getSourceControlEmptyState('/workspace', '/test-assets', 1, '')

  expect(result.message).toBe('No source control provider is available for this workspace.')
})

test('returns fallback message when extension management is unavailable', async () => {
  ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.getAllExtensions': async (): Promise<readonly unknown[]> => {
        throw new Error('Failed to load extensions')
      },
    }),
  )

  const result = await getSourceControlEmptyState('/workspace', '/test-assets', 1, '')

  expect(result.message).toBe('No source control provider is enabled or installed.')
})

test('returns no workspace message without querying extensions', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({})

  const result = await getSourceControlEmptyState('', '/test-assets', 1, '')

  expect(result.message).toBe('No workspace is open.')
  expect(mockRpc.invocations).toStrictEqual([])
})

test('discovers applicable empty actions without activating the contributing extensions', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.invokeForApplication': async () => [
      {
        disabled: true,
        sourceControlEmptyAction: { command: 'scm.disabled', label: 'Disabled', schemes: ['file'] },
      },
      { sourceControlEmptyAction: { command: 'scm.remote', label: 'Remote only', schemes: ['remote-ssh'] } },
      { sourceControlEmptyAction: { command: 'scm.invalid', label: '', schemes: ['file'] } },
      { sourceControlEmptyAction: { command: 'scm.init', label: 'Initialize Repository', schemes: ['file'] } },
      { sourceControlEmptyAction: { command: 'scm.init', label: 'Duplicate', schemes: ['file'] } },
    ],
  })

  const result = await getSourceControlEmptyState('file:///workspace', '/test-assets', 1, 'app')

  expect(result.actions).toStrictEqual([{ command: 'scm.init', label: 'Initialize Repository' }])
  expect(mockRpc.invocations).toStrictEqual([['Extensions.invokeForApplication', 'app', 'Extensions.getAllExtensions', '/test-assets', 1]])
})
