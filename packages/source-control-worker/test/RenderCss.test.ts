import { test, expect } from '@jest/globals'
import { ViewletCommand } from '@lvce-editor/constants'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as RenderCss from '../src/parts/RenderCss/RenderCss.ts'

const getExpectedCss = (inputBoxHeight: number): string => `:root {
  --SourceControlInputHeight: ${inputBoxHeight}px;
}

.SourceControl .ViewSourceControlInput {
  display: flex;
  align-items: flex-start;
}

.SourceControl .ViewSourceControlInput > textarea {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.SourceControlInputAction {
  background: transparent;
  color: inherit;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.SourceControlInputAction > .MaskIcon {
  pointer-events: none;
  width: 16px;
  height: 16px;
}

.SourceControlButton > .MaskIcon {
  pointer-events: none;
}

.SourceControl > .Message {
  padding-left: 20px;
  padding-right: 20px;
}

.SourceControl .SplitButtonContent > .MaskIcon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
  flex-shrink: 0;
}

.SourceControl .ScrollBarThumb {
  height: 0px;
  translate: 0 0px;
}

.SourceControlItems > .TreeItem:first-child {
  margin-top: 0px;
}

.SourceControlItems .TreeItemActive {
  --SourceControlButtonsDisplay: flex;
}

.IndentRight-12 {
  padding-right: 12px;
}
`

test('renderCss - returns correct command with CSS', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 1,
    inputBoxHeight: 30,
    visibleItems: [],
  }

  const result = RenderCss.renderCss(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetCss, 1, getExpectedCss(30)])
})

test('renderCss - handles different input box heights', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 2,
    inputBoxHeight: 50,
    visibleItems: [],
  }

  const result = RenderCss.renderCss(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetCss, 2, getExpectedCss(50)])
})

test('renderCss - handles zero height', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 3,
    inputBoxHeight: 0,
    visibleItems: [],
  }

  const result = RenderCss.renderCss(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetCss, 3, getExpectedCss(0)])
})

test('renderCss - handles large height values', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 4,
    inputBoxHeight: 200,
    visibleItems: [],
  }

  const result = RenderCss.renderCss(oldState, newState)

  expect(result).toStrictEqual([ViewletCommand.SetCss, 4, getExpectedCss(200)])
})

test('renderCss - generates indent CSS rules', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    id: 5,
    indents: [0, 16],
    inputBoxHeight: 30,
    visibleItems: [
      {
        badgeCount: 0,
        buttons: [],
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: '',
        file: 'test1',
        fileIcon: '',
        groupId: 'test',
        icon: '',
        indent: 0,
        index: 0,
        label: 'test1',
        posInSet: 1,
        setSize: 1,
        type: 1,
      },
      {
        badgeCount: 0,
        buttons: [],
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: '',
        file: 'test2',
        fileIcon: '',
        groupId: 'test',
        icon: '',
        indent: 16,
        index: 0,
        label: 'test2',
        posInSet: 1,
        setSize: 1,
        type: 0,
      },
    ],
  }

  const result = RenderCss.renderCss(oldState, newState)

  expect(result).toStrictEqual([
    ViewletCommand.SetCss,
    5,
    `:root {
  --SourceControlInputHeight: 30px;
}

.SourceControl .ViewSourceControlInput {
  display: flex;
  align-items: flex-start;
}

.SourceControl .ViewSourceControlInput > textarea {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.SourceControlInputAction {
  background: transparent;
  color: inherit;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.SourceControlInputAction > .MaskIcon {
  pointer-events: none;
  width: 16px;
  height: 16px;
}

.SourceControlButton > .MaskIcon {
  pointer-events: none;
}

.SourceControl > .Message {
  padding-left: 20px;
  padding-right: 20px;
}

.SourceControl .SplitButtonContent > .MaskIcon {
  width: 16px;
  height: 16px;
  margin-right: 4px;
  flex-shrink: 0;
}

.SourceControl .ScrollBarThumb {
  height: 0px;
  translate: 0 0px;
}

.SourceControlItems > .TreeItem:first-child {
  margin-top: 0px;
}

.SourceControlItems .TreeItemActive {
  --SourceControlButtonsDisplay: flex;
}

.Indent-0 {
  padding-left: 0px;
}
.Indent-16 {
  padding-left: 16px;
}
.IndentRight-12 {
  padding-right: 12px;
}
`,
  ])
})

test('renderCss - positions scrollbar and first visible item', () => {
  const oldState: SourceControlState = createDefaultState()
  const newState: SourceControlState = {
    ...createDefaultState(),
    deltaY: 50,
    finalDeltaY: 200,
    headerHeight: 40,
    height: 200,
    itemHeight: 20,
    scrollBarHeight: 40,
  }

  const result = RenderCss.renderCss(oldState, newState)
  const css = result[2]

  expect(css).toContain('height: 40px;')
  expect(css).toContain('translate: 0 30px;')
  expect(css).toContain('margin-top: -10px;')
})
