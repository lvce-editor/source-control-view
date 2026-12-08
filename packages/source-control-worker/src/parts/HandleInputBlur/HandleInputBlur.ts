import { WhenExpression } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

export const handleInputBlur = async (state: SourceControlState): Promise<SourceControlState> => {
  const { focus } = state
  if (focus !== WhenExpression.FocusSourceControlInput) {
    return state
  }
  // Forget the input focus so focusing it again re-applies the focus context.
  return {
    ...state,
    focus: 0,
  }
}
