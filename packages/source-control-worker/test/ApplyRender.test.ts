import { test, expect } from '@jest/globals'
import { ViewletCommand } from '@lvce-editor/constants'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import * as ApplyRender from '../src/parts/ApplyRender/ApplyRender.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffType from '../src/parts/DiffType/DiffType.ts'

test('applyRender - returns empty array for empty diffResult', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = createDefaultState()
  const diffResult: readonly number[] = []

  const result = ApplyRender.applyRender(oldState, newState, diffResult)

  expect(result).toStrictEqual([])
})

test('applyRender - returns single command for RenderItems diff type', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 1,
    inputPlaceholder: '',
    splitButtonEnabled: false,
    visibleItems: [],
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderItems])

  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual([ViewletCommand.SetDom2, 1, expect.any(Object)])
})

test('applyRender - returns single command for RenderValue diff type', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 2,
    inputValue: 'test value',
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderValue])

  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual([ViewletCommand.SetValueByName, 2, expect.any(String), 'test value'])
})

test('applyRender - returns single command for RenderCss diff type', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 3,
    inputBoxHeight: 30,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderCss])

  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual([ViewletCommand.SetCss, 3, expect.stringContaining('--SourceControlInputHeight: 30px')])
})

test('applyRender - returns single command for RenderFocusContext diff type', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    focus: 5,
    id: 4,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderFocusContext])

  expect(result).toHaveLength(1)
  expect(result[0]).toStrictEqual([ViewletCommand.SetFocusContext, 4, 5])
})

test('applyRender - returns multiple commands for multiple diff types', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    focus: 10,
    id: 5,
    inputBoxHeight: 40,
    inputPlaceholder: '',
    inputValue: 'test',
    splitButtonEnabled: false,
    visibleItems: [],
  }

  const result = ApplyRender.applyRender(oldState, newState, [
    DiffType.RenderItems,
    DiffType.RenderValue,
    DiffType.RenderCss,
    DiffType.RenderFocusContext,
  ])

  expect(result).toHaveLength(4)
  expect(result[0]).toStrictEqual([ViewletCommand.SetDom2, 5, expect.any(Object)])
  expect(result[1]).toStrictEqual([ViewletCommand.SetValueByName, 5, expect.any(String), 'test'])
  expect(result[2]).toStrictEqual([ViewletCommand.SetCss, 5, expect.stringContaining('--SourceControlInputHeight: 40px')])
  expect(result[3]).toStrictEqual([ViewletCommand.SetFocusContext, 5, 10])
})

test('applyRender - handles duplicate diff types', (): void => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    focus: 7,
    id: 6,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderFocusContext, DiffType.RenderFocusContext])

  expect(result).toHaveLength(2)
  expect(result[0]).toStrictEqual([ViewletCommand.SetFocusContext, 6, 7])
  expect(result[1]).toStrictEqual([ViewletCommand.SetFocusContext, 6, 7])
})

test('applyRender - restores the input value when the whole dom is replaced', (): void => {
  const oldState: SourceControlState = {
    ...createDefaultState(),
    id: 4,
    inputValue: 'typed while loading',
    loading: true,
  }
  const newState: SourceControlState = {
    ...oldState,
    loading: false,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderIncremental])

  expect(result).toHaveLength(2)
  expect(result[0]).toStrictEqual([ViewletCommand.SetDom2, 4, expect.any(Array)])
  expect(result[1]).toStrictEqual([ViewletCommand.SetValueByName, 4, expect.any(String), 'typed while loading'])
})

test('applyRender - does not render the input value twice when the dom is replaced', (): void => {
  const oldState: SourceControlState = {
    ...createDefaultState(),
    id: 5,
    loading: true,
  }
  const newState: SourceControlState = {
    ...oldState,
    inputValue: 'restored message',
    loading: false,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderIncremental, DiffType.RenderValue])

  expect(result).toHaveLength(2)
  expect(result[1]).toStrictEqual([ViewletCommand.SetValueByName, 5, expect.any(String), 'restored message'])
})

test('applyRender - does not render an empty input value after replacing the dom', (): void => {
  const oldState: SourceControlState = {
    ...createDefaultState(),
    id: 6,
    loading: true,
  }
  const newState: SourceControlState = {
    ...oldState,
    loading: false,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderIncremental])

  expect(result).toHaveLength(1)
})

test('applyRender - patches keep the existing input element and value', (): void => {
  const oldState: SourceControlState = {
    ...createDefaultState(),
    id: 7,
    inputValue: 'message',
  }
  const newState: SourceControlState = {
    ...oldState,
    inProgress: true,
  }

  const result = ApplyRender.applyRender(oldState, newState, [DiffType.RenderIncremental])

  expect(result).toHaveLength(1)
  expect(result[0][0]).toBe('Viewlet.setPatches')
})
