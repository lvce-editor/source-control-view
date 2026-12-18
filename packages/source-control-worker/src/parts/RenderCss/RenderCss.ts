import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as GetIndentRule from '../GetIndentRule/GetIndentRule.ts'
import * as GetUnique from '../GetUnique/GetUnique.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'

export const renderCss = (oldState: SourceControlState, newState: SourceControlState): RenderCommand => {
  const { deltaY, finalDeltaY, headerHeight, height, id, indents, inputBoxHeight, itemHeight, scrollBarHeight } = newState
  const uniqueIndents = GetUnique.getUnique(indents)
  const indentRules = uniqueIndents.map(GetIndentRule.getIndentRule).join('\n')
  const listHeight = Math.max(height - headerHeight, 0)
  const scrollBarY = scrollBarHeight > 0 ? ScrollBarFunctions.getScrollBarY(deltaY, finalDeltaY, listHeight, scrollBarHeight) : 0
  const itemOffset = -(deltaY % itemHeight)
  const indentCss = indentRules ? `${indentRules}\n` : ''
  const css = `:root {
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
  height: ${scrollBarHeight}px;
  translate: 0 ${Math.round(scrollBarY)}px;
}

.SourceControlItems > .TreeItem:first-child {
  margin-top: ${itemOffset}px;
}

.SourceControlItems .TreeItemActive {
  --SourceControlButtonsDisplay: flex;
}

${indentCss}.IndentRight-12 {
  padding-right: 12px;
}
`
  return [ViewletCommand.SetCss, id, css]
}
