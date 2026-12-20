import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getClickedIndex } from '../GetClickedIndex/GetClickedIndex.ts'
import { handleClickSourceControlButtons } from '../HandleClickSourceControlButtons/HandleClickSourceControlButtons.ts'
import * as SelectIndex from '../SelectIndex/SelectIndex.ts'

export const handleClickAt = async (
  state: SourceControlState,
  eventX: number,
  eventY: number,
  name: string,
  shiftKey = false,
  dataIndex?: string,
): Promise<SourceControlState> => {
  const { minLineY } = state
  const index = getClickedIndex(state, eventX, eventY, dataIndex)
  if (name) {
    return handleClickSourceControlButtons(state, index - minLineY, name)
  }
  return SelectIndex.selectIndex(state, index, shiftKey)
}
