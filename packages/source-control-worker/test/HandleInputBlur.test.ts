import { expect, test } from '@jest/globals'
import { WhenExpression } from '@lvce-editor/constants'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleInputBlur } from '../src/parts/HandleInputBlur/HandleInputBlur.ts'

test('handleInputBlur - clears input focus', async (): Promise<void> => {
  const state: SourceControlState = {
    ...createDefaultState(),
    focus: WhenExpression.FocusSourceControlInput,
  }
  const result = await handleInputBlur(state)
  expect(result.focus).toBe(0)
})

test('handleInputBlur - keeps list focus', async (): Promise<void> => {
  const state: SourceControlState = {
    ...createDefaultState(),
    focus: WhenExpression.FocusSourceControlList,
  }
  const result = await handleInputBlur(state)
  expect(result).toBe(state)
})
