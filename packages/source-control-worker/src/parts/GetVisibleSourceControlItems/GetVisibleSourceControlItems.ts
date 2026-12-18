import type { ActionsCache } from '../ActionsCache/ActionsCache.ts'
import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { FileIconCache } from '../FileIconCache/FileIconCache.ts'
import type { VisibleItem } from '../VisibleItem/VisibleItem.ts'
import * as EmptySourceControlButtons from '../EmptySourceControlButtons/EmptySourceControlButton.ts'
import { getContextId } from '../GetContextId/GetContextId.ts'
import * as GetIconCacheKey from '../GetIconCacheKey/GetIconCacheKey.ts'
import { getSelectionKey } from '../GetSelectionKey/GetSelectionKey.ts'
import * as GetTreeItemIndent from '../GetTreeItemIndent/GetTreeItemIndent.ts'

export const getVisibleSourceControlItems = (
  items: readonly DisplayItem[],
  minLineY: number,
  maxLineY: number,
  actionsCache: ActionsCache,
  fileIconCache: FileIconCache,
  selectedItems: readonly string[] = [],
  focusedIndex = -1,
): readonly VisibleItem[] => {
  const visible: VisibleItem[] = []
  for (let i = minLineY; i < maxLineY; i++) {
    const item = items[i]
    const contextId = getContextId(item.groupId, item.type, item.directory)
    const contributedButtons = actionsCache[contextId] || EmptySourceControlButtons.emptySourceControlButtons
    const filteredButtons = contributedButtons.filter((button) => button.command !== 'git.addToGitignore')
    const buttons = filteredButtons.length > 0 ? filteredButtons : EmptySourceControlButtons.emptySourceControlButtons
    const path = item.file || item.directory
    const cacheKey = path ? GetIconCacheKey.getIconCacheKey(path, item.type) : ''
    const fileIcon = cacheKey ? fileIconCache[cacheKey] || '' : ''
    const indent = GetTreeItemIndent.getTreeItemIndent(item.type, item.depth)
    visible.push({
      ...item,
      buttons,
      fileIcon,
      ...(i === focusedIndex && { focused: true }),
      indent,
      selected: selectedItems.includes(getSelectionKey(item)),
    })
  }
  return visible
}
