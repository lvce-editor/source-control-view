import { DirentType } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getSelectionKey } from '../GetSelectionKey/GetSelectionKey.ts'
import { getVisibleSourceControlItems } from '../GetVisibleSourceControlItems/GetVisibleSourceControlItems.ts'

// Selects every file between the anchor index and index (inclusive, either direction).
// The anchor is kept unchanged so that further shift+clicks pivot around it.
export const selectRange = (state: SourceControlState, anchorIndex: number, index: number): SourceControlState => {
  const { actionsCache, fileIconCache, items, maxLineY, minLineY } = state
  const start = Math.min(anchorIndex, index)
  const end = Math.max(anchorIndex, index)
  const selectedItems: string[] = []
  for (let i = start; i <= end; i++) {
    const item = items[i]
    if (item.type === DirentType.File) {
      selectedItems.push(getSelectionKey(item))
    }
  }
  return {
    ...state,
    focusedIndex: index,
    selectedItems,
    visibleItems: getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache, selectedItems, index),
  }
}
