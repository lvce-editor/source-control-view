import { DirentType } from '@lvce-editor/constants'
import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import { getSelectionKey } from '../GetSelectionKey/GetSelectionKey.ts'

// Drops selected keys whose file is no longer present after a refresh.
export const pruneSelectedItems = (selectedItems: readonly string[] | undefined, items: readonly DisplayItem[]): readonly string[] | undefined => {
  if (!selectedItems || selectedItems.length === 0) {
    return selectedItems
  }
  const existing = new Set<string>()
  for (const item of items) {
    if (item.type === DirentType.File) {
      existing.add(getSelectionKey(item))
    }
  }
  const pruned = selectedItems.filter((key) => existing.has(key))
  return pruned.length === selectedItems.length ? selectedItems : pruned
}
