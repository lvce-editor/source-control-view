import { expect, jest, test } from '@jest/globals'
import { IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleActionClick } from '../src/parts/HandleActionClick/HandleActionClick.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'

test('handleActionClick - commit and push is not implemented yet', async (): Promise<void> => {
  const consoleWarnSpy = jest.spyOn(globalThis.console, 'warn').mockImplementation(() => {})
  const state = createDefaultState()
  const result = await handleActionClick(state, InputName.CommitAndPush)
  expect(result).toBe(state)
  expect(consoleWarnSpy).toHaveBeenCalledWith('[source-control-worker] CommitAndPush action not yet implemented')
  consoleWarnSpy.mockRestore()
})

test('handleActionClick - unknown action', async (): Promise<void> => {
  const consoleWarnSpy = jest.spyOn(globalThis.console, 'warn').mockImplementation(() => {})
  const state = createDefaultState()
  const result = await handleActionClick(state, 'Unknown')
  expect(result).toBe(state)
  expect(consoleWarnSpy).toHaveBeenCalledWith('[source-control-worker] Unknown action name: Unknown')
  consoleWarnSpy.mockRestore()
})

test('handleActionClick - generate commit message without provider', async (): Promise<void> => {
  const state = createDefaultState()
  const result = await handleActionClick(state, InputName.GenerateCommitMessage)
  expect(result.inputMessage).toBe('Failed to generate commit message: no source control provider found')
})

test('handleActionClick - refresh', async (): Promise<void> => {
  using _iconRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': async (): Promise<readonly string[]> => [],
  })
  const state: SourceControlState = {
    ...createDefaultState(),
    inputPlaceholder: '',
  }
  const result = await handleActionClick(state, InputName.Refresh)
  expect(result.inputPlaceholder).toBe('Message (Enter) to commit')
})
