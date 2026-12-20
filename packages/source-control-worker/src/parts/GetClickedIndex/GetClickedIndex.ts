import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getIndex } from '../GetIndex/GetIndex.ts'

const parseDataIndex = (dataIndex: string | undefined): number => {
  if (!dataIndex) {
    return -1
  }
  const index = Number(dataIndex)
  if (!Number.isSafeInteger(index) || index < 0) {
    return -1
  }
  return index
}

// Prefer the row index rendered into the clicked row's data-index attribute,
// so hit testing does not depend on header height or scroll offset. Fall back
// to the pointer position for callers that only provide coordinates.
export const getClickedIndex = (state: SourceControlState, eventX: number, eventY: number, dataIndex: string | undefined): number => {
  const index = parseDataIndex(dataIndex)
  if (index !== -1) {
    return index
  }
  return getIndex(state, eventX, eventY)
}
