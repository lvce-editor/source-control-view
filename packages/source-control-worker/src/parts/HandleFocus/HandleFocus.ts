import { InputSource, WhenExpression } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getVisibleSourceControlItems } from '../GetVisibleSourceControlItems/GetVisibleSourceControlItems.ts'

export const handleInputFocus = async (state: SourceControlState): Promise<SourceControlState> => {
  const { actionsCache, fileIconCache, items, maxLineY, minLineY, selectedItems } = state
  return {
    ...state,
    focus: WhenExpression.FocusSourceControlInput,
    inputSource: InputSource.Script,
    visibleItems: getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache, selectedItems),
  }
}
