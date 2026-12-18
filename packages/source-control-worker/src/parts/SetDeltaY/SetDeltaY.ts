import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getIndents } from '../GetIndents/GetIndents.ts'
import { getNumberOfVisibleItems } from '../GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'
import * as GetVisibleSourceControlItemsWithIcons from '../GetVisibleSourceControlItemsWithIcons/GetVisibleSourceControlItemsWithIcons.ts'

export const setDeltaY = async (state: SourceControlState, newDeltaY: number): Promise<SourceControlState> => {
  const { actionsCache, fileIconCache, finalDeltaY, focusedIndex, headerHeight, height, indents, itemHeight, items, selectedItems } = state
  const normalizedDeltaY = Math.min(Math.max(newDeltaY, 0), finalDeltaY)
  const newMinLineY = Math.floor(normalizedDeltaY / itemHeight)
  const total = items.length
  const listHeight = height - headerHeight
  const visibleCount = getNumberOfVisibleItems(listHeight, itemHeight)
  const maxLineY = Math.min(newMinLineY + visibleCount, total)
  const { fileIconCache: newFileIconCache, visibleItems } = await GetVisibleSourceControlItemsWithIcons.getVisibleSourceControlItemsWithIcons(
    items,
    newMinLineY,
    maxLineY,
    actionsCache,
    fileIconCache,
    selectedItems,
    focusedIndex,
  )
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- SourceControlStates.wrapCommand applies only the changed fields onto the latest state.
    ...state,
    deltaY: normalizedDeltaY,
    fileIconCache: newFileIconCache,
    indents: getIndents(indents, visibleItems),
    maxLineY,
    minLineY: newMinLineY,
    visibleItems,
  }
}
