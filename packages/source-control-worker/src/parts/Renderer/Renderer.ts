import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

export interface Renderer {
  (oldState: SourceControlState, newState: SourceControlState): RenderCommand | readonly []
}
