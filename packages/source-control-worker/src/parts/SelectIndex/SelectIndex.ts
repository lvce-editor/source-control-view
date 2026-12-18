import { DirentType } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getVisibleSourceControlItems } from '../GetVisibleSourceControlItems/GetVisibleSourceControlItems.ts'
import { handleClickDirectory } from '../HandleClickDirectory/HandleClickDirectory.ts'
import { handleClickDirectoryExpanded } from '../HandleClickDirectoryExpanded/HandleClickDirectoryExpanded.ts'
import { handleClickFile } from '../HandleClickFile/HandleClickFile.ts'
import * as Logger from '../Logger/Logger.ts'

export const selectIndex = async (state: SourceControlState, index: number, shiftKey = false): Promise<SourceControlState> => {
  const { actionsCache, anchorItem, fileIconCache, items, maxLineY, minLineY } = state
  if (index < 0 || index >= items.length) {
    return state
  }
  const anchorIndex = shiftKey && anchorItem ? items.findIndex((item) => `${item.groupId}\0${item.file}` === anchorItem) : -1
  if (anchorIndex !== -1) {
    // shift+click: select every file between the anchor and index, keeping the anchor
    const selectedItems: string[] = []
    for (let i = Math.min(anchorIndex, index); i <= Math.max(anchorIndex, index); i++) {
      if (items[i].type === DirentType.File) {
        selectedItems.push(`${items[i].groupId}\0${items[i].file}`)
      }
    }
    return {
      ...state,
      focusedIndex: index,
      selectedItems,
      visibleItems: getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache, selectedItems, index),
    }
  }
  const item = items[index]
  switch (item.type) {
    case DirentType.Directory:
      return handleClickDirectory({ ...state, focusedIndex: index }, item)
    case DirentType.DirectoryExpanded:
      return handleClickDirectoryExpanded({ ...state, focusedIndex: index }, item)
    case DirentType.File: {
      const selectedKey = `${item.groupId}\0${item.file}`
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
