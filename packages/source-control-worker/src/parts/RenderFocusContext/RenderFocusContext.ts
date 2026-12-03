import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

export const renderFocusContext = (oldState: SourceControlState, newState: SourceControlState): RenderCommand => {
  const { focus, id } = newState
  return [ViewletCommand.SetFocusContext, id, focus]
}
