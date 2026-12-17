import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

export const handleMouseOver = async (state: SourceControlState, index: number): Promise<SourceControlState> => {
  const { items } = state
  if (index < 0 || index >= items.length) {
    return state
  }
  return {
    ...state,
  }
}
