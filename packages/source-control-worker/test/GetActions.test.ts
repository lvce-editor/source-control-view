import { expect, test } from '@jest/globals'
import { PlatformType, ViewMode } from '@lvce-editor/constants'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetActions from '../src/parts/GetActions/GetActions.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as MaskIcon from '../src/parts/MaskIcon/MaskIcon.ts'

test('getActions - omits generate commit message action when disabled', () => {
  const state = createDefaultState()

  const result = GetActions.getActions(state)

  expect(result.map((action) => action.name)).toStrictEqual([InputName.CommitAndPush, InputName.Refresh, InputName.MoreActions])
})

test('getActions - does not hardcode an extension input action', () => {
  const state: SourceControlState = {
    ...createDefaultState(),
    showGenerateCommitMessageButton: true,
  }

  const result = GetActions.getActions(state)

  expect(result.map((action) => action.name)).toStrictEqual([InputName.CommitAndPush, InputName.Refresh, InputName.MoreActions])
})

test('getActions - only shows refresh in web when no provider is available', () => {
  const state = {
    ...createDefaultState(),
    platform: PlatformType.Web,
  }

  const result = GetActions.getActions(state)

  expect(result.map((action) => action.name)).toStrictEqual([InputName.Refresh])
})

test('getActions - keeps the view mode toggle out of the toolbar in tree view', () => {
  const state: SourceControlState = {
    ...createDefaultState(),
    viewMode: ViewMode.Tree,
  }

  const result = GetActions.getActions(state)

  expect(result.map((action) => action.name)).toStrictEqual([InputName.CommitAndPush, InputName.Refresh, InputName.MoreActions])
  expect(result.at(-1)).toStrictEqual(expect.objectContaining({ icon: MaskIcon.Ellipsis, id: 'More Actions' }))
})
