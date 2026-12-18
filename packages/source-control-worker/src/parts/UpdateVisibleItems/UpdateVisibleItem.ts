import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getDisplayItems } from '../GetDisplayItems/GetDisplayItems.ts'
import { getFinalDeltaY } from '../GetFinalDeltaY/GetFinalDeltaY.ts'
import { getIndents } from '../GetIndents/GetIndents.ts'
import { getListHeight } from '../GetListHeight/GetListHeight.ts'
import * as GetNumberOfVisibleItems from '../GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'
import * as GetVisibleSourceControlItemsWithIcons from '../GetVisibleSourceControlItemsWithIcons/GetVisibleSourceControlItemsWithIcons.ts'
import { getScrollBarSize } from '../ScrollBarFunctions/ScrollBarFunctions.ts'

export const updateVisibleItems = async (
  state: Readonly<SourceControlState>,
  expandedGroups: Readonly<Record<string, boolean>>,
): Promise<SourceControlState> => {
  const {
    actionsCache,
    allGroups,
    fileIconCache,
    focusedIndex,
    headerHeight,
    height,
    iconDefinitions,
    indents,
    itemHeight,
    minimumSliderSize,
    selectedItems,
    viewMode,
  } = state
  const displayItems = await getDisplayItems(allGroups, expandedGroups, iconDefinitions, viewMode)
  const badgeCount = allGroups.reduce((sum, group) => sum + group.items.length, 0)
  const total = displayItems.length
  const availableListHeight = Math.max(height - headerHeight, 0)
  const listHeight = getListHeight(total, itemHeight, availableListHeight)
  const contentHeight = total * itemHeight
  const finalDeltaY = getFinalDeltaY(listHeight, itemHeight, total)
  const scrollBarHeight = getScrollBarSize(availableListHeight, contentHeight, minimumSliderSize)
  const numberOfVisible = GetNumberOfVisibleItems.getNumberOfVisibleItems(listHeight, itemHeight)
  const minLineY = 0
  const maxLineY = Math.min(numberOfVisible, total)
  const { fileIconCache: newFileIconCache, visibleItems } = await GetVisibleSourceControlItemsWithIcons.getVisibleSourceControlItemsWithIcons(
    displayItems,
    minLineY,
    maxLineY,
    actionsCache,
    fileIconCache,
    selectedItems,
    focusedIndex,
  )
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- SourceControlStates.wrapCommand applies only the changed fields onto the latest state.
    ...state,
    badgeCount,
    deltaY: 0,
    expandedGroups,
    fileIconCache: newFileIconCache,
    finalDeltaY,
    indents: getIndents(indents, visibleItems),
    items: displayItems,
    maxLineY,
    minLineY,
    scrollBarHeight,
    visibleItems,
  }
}
