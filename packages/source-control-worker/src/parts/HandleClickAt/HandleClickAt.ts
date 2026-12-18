import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getIndex } from '../GetIndex/GetIndex.ts'
import { handleClickSourceControlButtons } from '../HandleClickSourceControlButtons/HandleClickSourceControlButtons.ts'
import * as SelectIndex from '../SelectIndex/SelectIndex.ts'

export const handleClickAt = async (
  state: SourceControlState,
  eventX: number,
  eventY: number,
  name: string,
  shiftKey = false,
): Promise<SourceControlState> => {
  const { minLineY } = state
  const index = getIndex(state, eventX, eventY)
  if (name) {
    return handleClickSourceControlButtons(state, index - minLineY, name)
  }
  return SelectIndex.selectIndex(state, index, shiftKey)
}
