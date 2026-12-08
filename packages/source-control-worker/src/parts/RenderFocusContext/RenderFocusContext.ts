import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

export const renderFocusContext = (oldState: SourceControlState, newState: SourceControlState): RenderCommand | readonly [] => {
  const { focus, id } = newState
  if (focus === 0) {
    // Blur renders can arrive after another view took focus; do not reset its focus context.
    return []
  }
  return [ViewletCommand.SetFocusContext, id, focus]
}
