import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getIndents } from '../GetIndents/GetIndents.ts'
import * as GetVisibleSourceControlItemsWithIcons from '../GetVisibleSourceControlItemsWithIcons/GetVisibleSourceControlItemsWithIcons.ts'

export const updateIcons = async (state: SourceControlState): Promise<SourceControlState> => {
  const { actionsCache, focusedIndex, indents, items, maxLineY, minLineY, selectedItems } = state
  const { fileIconCache, visibleItems } = await GetVisibleSourceControlItemsWithIcons.getVisibleSourceControlItemsWithIcons(
    items,
    minLineY,
    maxLineY,
    actionsCache,
    Object.create(null),
    selectedItems,
    focusedIndex,
  )
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- SourceControlStates.wrapCommand applies only the changed fields onto the latest state.
    ...state,
    fileIconCache,
    indents: getIndents(indents, visibleItems),
    visibleItems,
  }
}
