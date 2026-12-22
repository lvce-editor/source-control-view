import { expect, test } from '@jest/globals'
import { InputSource } from '@lvce-editor/constants'
import { ExtensionHost, ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import { RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleGenerateCommitMessage } from '../src/parts/HandleGenerateCommitMessage/HandleGenerateCommitMessage.ts'
import { withApplicationRouting } from './test-util/WithApplicationRouting.ts'

test('handleGenerateCommitMessage - populates input value from provider', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.generateCommitMessage': async (): Promise<string> => 'feat: generated commit message',
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const rendererCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 40,
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(rendererCommandMap))
  RendererWorker.registerMockRpc(rendererCommandMap)
  TextMeasurementWorker.registerMockRpc(rendererCommandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    assetDir: '/test-asset-dir',
    enabledProviderIds: ['test-provider'],
    inputMessage: 'Previous error',
    width: 200,
  }

  const result = await handleGenerateCommitMessage(state)

  expect(result.inputValue).toBe('feat: generated commit message')
  expect(result.inputMessage).toBe('')
  expect(result.inputSource).toBe(InputSource.Script)
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.generateCommitMessage', 'test-provider']])
})

test('handleGenerateCommitMessage - shows helpful error when provider throws', async (): Promise<void> => {
  const extensionHostCommandMap = {
    'ExtensionHostSourceControl.generateCommitMessage': async (): Promise<string> => {
      throw new Error('provider offline')
    },
  }
  const extensionHostMockRpc = ExtensionHost.registerMockRpc(extensionHostCommandMap)

  const rendererCommandMap = {
    'Extensions.activateByEvent': async (): Promise<void> => {},
  }
  ExtensionManagementWorker.registerMockRpc(withApplicationRouting(rendererCommandMap))
  RendererWorker.registerMockRpc(rendererCommandMap)
  TextMeasurementWorker.registerMockRpc(rendererCommandMap)

  const state: SourceControlState = {
    ...createDefaultState(),
    assetDir: '/test-asset-dir',
    enabledProviderIds: ['test-provider'],
  }

  const result = await handleGenerateCommitMessage(state)

  expect(result.inputValue).toBe('')
  expect(result.inputMessage).toBe('Failed to generate commit message: provider offline')
  expect(extensionHostMockRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.generateCommitMessage', 'test-provider']])
})

test('handleGenerateCommitMessage - shows generic error for errors without message', async (): Promise<void> => {
  using _extensionHostMockRpc = ExtensionHost.registerMockRpc({
    'ExtensionHostSourceControl.generateCommitMessage': async (): Promise<string> => {
      const error = new Error('provider offline')
      error.message = ''
      throw error
    },
  })
  using _extensionManagementMockRpc = ExtensionManagementWorker.registerMockRpc(
    withApplicationRouting({
      'Extensions.activateByEvent': async (): Promise<void> => {},
    }),
  )
  const state: SourceControlState = {
    ...createDefaultState(),
    enabledProviderIds: ['test-provider'],
  }
  const result = await handleGenerateCommitMessage(state)
  expect(result.inputMessage).toBe('Failed to generate commit message')
})
