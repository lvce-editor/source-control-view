import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'

const isRenderCommand = (result: RenderCommand | readonly []): result is RenderCommand => {
  return result.length > 0
}

export const applyRender = (oldState: SourceControlState, newState: SourceControlState, diffResult: readonly number[]): readonly RenderCommand[] => {
  const commands: RenderCommand[] = []
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    const result = fn(oldState, newState)
    if (isRenderCommand(result)) {
      commands.push(result)
    }
  }
  return commands
}
