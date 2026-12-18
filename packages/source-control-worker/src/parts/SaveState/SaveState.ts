import type { SavedState } from '../SavedState/SavedState.ts'
import * as Assert from '../Assert/Assert.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

export const saveState = (uid: number): SavedState => {
  Assert.number(uid)
  const { newState } = SourceControlStates.get(uid)
  const { defaultInputValue = '', expandedGroups, history, inputValue, maxLineY, root, viewMode } = newState
  return {
    defaultInputValue: defaultInputValue,
    deltaY: 0,
    expandedGroups,
    history,
    inputValue,
    maxLineY,
    minLineY: 0,
    root,
    viewMode,
  }
}
