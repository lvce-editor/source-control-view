import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as DiffType from '../DiffType/DiffType.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'
import { renderValue } from '../RenderValue/RenderValue.ts'

const isRenderCommand = (result: RenderCommand | readonly []): result is RenderCommand => {
  return result.length > 0
}

const replacesDom = (command: RenderCommand): boolean => {
  const [method, , dom] = command
  return method === ViewletCommand.SetDom2 && Array.isArray(dom) && dom.length > 0
}

export const applyRender = (oldState: SourceControlState, newState: SourceControlState, diffResult: readonly number[]): readonly RenderCommand[] => {
  const commands: RenderCommand[] = []
  let domReplaced = false
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    const result = fn(oldState, newState)
    if (!isRenderCommand(result)) {
      continue
    }
    commands.push(result)
    domReplaced ||= replacesDom(result)
  }
  // Replacing the whole dom creates a new, empty input element. Restore a
  // message that was entered earlier, for example while the view was loading.
  if (domReplaced && newState.inputValue && !diffResult.includes(DiffType.RenderValue)) {
    commands.push(renderValue(oldState, newState))
  }
  return commands
}
