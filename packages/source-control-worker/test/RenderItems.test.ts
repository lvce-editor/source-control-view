import { test, expect } from '@jest/globals'
import { ViewletCommand } from '@lvce-editor/constants'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as RenderItems from '../src/parts/RenderItems/RenderItems.ts'

test('renderItems - returns correct command structure', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 1,
    inputPlaceholder: 'test placeholder',
    splitButtonEnabled: true,
    visibleItems: [],
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetDom2, 1, expect.any(Object)])
})

test('renderItems - handles different state values', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 2,
    inputPlaceholder: 'different placeholder',
    splitButtonEnabled: false,
    visibleItems: [
      {
        badgeCount: 0,
        buttons: [],
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: 'test detail',
        file: 'test.txt',
        fileIcon: 'file-icon',
        groupId: 'test-group',
        icon: 'file-icon',
        indent: 0,
        index: 0,
        label: 'Test Item',
        posInSet: 1,
        setSize: 1,
        type: 1,
      },
    ],
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetDom2, 2, expect.any(Object)])
})

test('renderItems - handles empty placeholder', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 3,
    inputPlaceholder: '',
    splitButtonEnabled: true,
    visibleItems: [
      {
        badgeCount: 0,
        buttons: [],
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: 'test detail 1',
        file: 'test1.txt',
        fileIcon: 'file-icon',
        groupId: 'test-group',
        icon: 'file-icon',
        indent: 0,
        index: 0,
        label: 'Test Item 1',
        posInSet: 1,
        setSize: 2,
        type: 1,
      },
      {
        badgeCount: 0,
        buttons: [],
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: 'test detail 2',
        file: 'test2.txt',
        fileIcon: 'file-icon',
        groupId: 'test-group',
        icon: 'file-icon',
        indent: 0,
        index: 0,
        label: 'Test Item 2',
        posInSet: 2,
        setSize: 2,
        type: 1,
      },
    ],
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetDom2, 3, expect.any(Object)])
})

test('renderItems - renders Explorer welcome when no workspace is open', () => {
  const state = { ...createDefaultState(), id: 4, initial: false, width: 450, workspaceUri: '' }
  const result = RenderItems.renderItems(state, state)
  const dom = result[2]

  expect(dom).toStrictEqual(
    expect.arrayContaining([
      expect.objectContaining({ className: ClassNames.Welcome }),
      expect.objectContaining({ className: ClassNames.WelcomeMessage }),
      expect.objectContaining({ className: `${ClassNames.Button} ${ClassNames.ButtonPrimary} ${ClassNames.ButtonNarrow}`, name: 'OpenFolder' }),
    ]),
  )

  const wideState = { ...state, width: 451 }
  const wideResult = RenderItems.renderItems(wideState, wideState)
  expect(wideResult[2]).toContainEqual(
    expect.objectContaining({ className: `${ClassNames.Button} ${ClassNames.ButtonPrimary} ${ClassNames.ButtonWide}`, name: 'OpenFolder' }),
  )
})

test('renderItems - shows unavailable message instead of commit controls without providers', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    providerUnavailableMessage: 'No source control extensions are installed.',
    sourceControlButtons: [
      {
        command: 'git.commitAndSync',
        icon: 'Check',
        id: 'git.commitAndSync',
        label: 'Commit & Sync',
      },
    ],
    workspaceUri: '/workspace',
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result).toStrictEqual([
    ViewletCommand.SetDom2,
    1,
    [
      expect.objectContaining({ childCount: 1 }),
      {
        childCount: 1,
        className: ClassNames.Message,
        type: VirtualDomElements.Div,
      },
      expect.objectContaining({
        text: 'No source control extensions are installed.',
        type: VirtualDomElements.Text,
      }),
    ],
  ])
})

test('renderItems - shows progress without unavailable message while loading', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    loading: true,
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result[2].slice(0, 3)).toStrictEqual([
    expect.objectContaining({
      ariaBusy: true,
      childCount: 3,
    }),
    {
      childCount: 1,
      className: ClassNames.ProgressContainer,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: ClassNames.Progress,
      type: VirtualDomElements.Div,
    },
  ])
  expect(result[2]).not.toContainEqual(
    expect.objectContaining({
      text: 'No source control extensions are installed.',
    }),
  )
})

test('renderItems - shows a load error instead of progress', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    providerUnavailableMessage: 'Unable to read repository state',
    workspaceUri: '/workspace',
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result[2]).toContainEqual(
    expect.objectContaining({
      text: 'Unable to read repository state',
      type: VirtualDomElements.Text,
    }),
  )
  expect(result[2]).not.toContainEqual(
    expect.objectContaining({
      className: ClassNames.Progress,
    }),
  )
})

test('renderItems - disables source control buttons without changes', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    enabledProviderIds: ['git'],
    sourceControlButtons: [
      {
        command: 'git.commitAndSync',
        icon: 'Check',
        id: 'git.commitAndSync',
        label: 'Commit & Sync',
      },
    ],
    workspaceUri: '/workspace',
  }

  const result = RenderItems.renderItems(oldState, newState)

  expect(result[2][4].className).toBe(`${ClassNames.SplitButton} ${ClassNames.SplitButtonDisabled}`)
  expect(result[2][5].ariaDisabled).toBe(true)
  expect(result[2][5].className).toBe(`${ClassNames.SplitButtonContent} ${ClassNames.SplitButtonContentDisabled}`)
})

test('renderItems - renders the contributed empty action as a native button', () => {
  const state = {
    ...createDefaultState(),
    emptyActions: [{ command: 'scm.init', label: 'Initialize Repository' }],
    providerUnavailableMessage: 'No source control provider is available for this workspace.',
    workspaceUri: '/workspace',
  }

  const dom = RenderItems.renderItems(state, state)[2]

  expect(dom).toContainEqual(expect.objectContaining({ name: 'scm.init', type: VirtualDomElements.Button }))
  expect(dom).toContainEqual(expect.objectContaining({ text: 'Initialize Repository', type: VirtualDomElements.Text }))
})
