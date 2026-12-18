import { DirentType } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getSelectionKey } from '../GetSelectionKey/GetSelectionKey.ts'
import { getVisibleSourceControlItems } from '../GetVisibleSourceControlItems/GetVisibleSourceControlItems.ts'
import { handleClickDirectory } from '../HandleClickDirectory/HandleClickDirectory.ts'
import { handleClickDirectoryExpanded } from '../HandleClickDirectoryExpanded/HandleClickDirectoryExpanded.ts'
import { handleClickFile } from '../HandleClickFile/HandleClickFile.ts'
import * as Logger from '../Logger/Logger.ts'
import { selectRange } from '../SelectRange/SelectRange.ts'

export const selectIndex = async (state: SourceControlState, index: number, shiftKey = false): Promise<SourceControlState> => {
  const { actionsCache, anchorItem, fileIconCache, items, maxLineY, minLineY } = state
  if (index < 0 || index >= items.length) {
    return state
  }
  if (shiftKey && anchorItem !== undefined) {
    const anchorIndex = items.findIndex((item) => item.type === DirentType.File && getSelectionKey(item) === anchorItem)
    if (anchorIndex !== -1) {
      return selectRange(state, anchorIndex, index)
    }
  }
  const item = items[index]
  switch (item.type) {
    case DirentType.Directory:
      return handleClickDirectory({ ...state, focusedIndex: index }, item)
    case DirentType.DirectoryExpanded:
      return handleClickDirectoryExpanded({ ...state, focusedIndex: index }, item)
    case DirentType.File: {
      const selectedKey = getSelectionKey(item)
      const selectedItems = [selectedKey]
      return handleClickFile(
        {
          ...state,
          anchorItem: selectedKey,
          focusedIndex: index,
          selectedItems,
          visibleItems: getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache, selectedItems, index),
        },
        item,
      )
    }
    default:
      Logger.warn(`unknown item type: ${item.type}`)
      return state
  }
}
