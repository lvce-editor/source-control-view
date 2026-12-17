import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getDirectoryKey } from '../GetDisplayItemsGroup/GetDisplayItemsGroup.ts'
import { updateVisibleItems } from '../UpdateVisibleItems/UpdateVisibleItem.ts'

export const handleClickDirectoryExpanded = async (
  state: SourceControlState,
  item: Pick<DisplayItem, 'directory' | 'groupId'>,
): Promise<SourceControlState> => {
  const { expandedGroups } = state
  const key = item.directory ? getDirectoryKey(item.groupId, item.directory) : item.groupId
  const newExpandedGroups = {
    ...expandedGroups,
    [key]: false,
  }
  return updateVisibleItems(state, newExpandedGroups)
}
