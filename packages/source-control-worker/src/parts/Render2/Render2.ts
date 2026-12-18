import { ViewletCommand } from '@lvce-editor/constants'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff from '../Diff/Diff.ts'
import * as DiffModules from '../DiffModules/DiffModules.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

const renderDirect = async (uid: number, commands: readonly RenderCommand[]): Promise<readonly RenderCommand[]> => {
  const rendererWorkerCommands = commands.filter((command) => command[0] === ViewletCommand.SetFocusContext)
  const rendererProcessCommands = commands.filter((command) => command[0] !== ViewletCommand.SetFocusContext)
  const transactionId: number = await RendererProcess.invoke('Viewlet.queueCommands', uid, rendererProcessCommands)
  return [...rendererWorkerCommands, ['Viewlet.commitPending', uid, transactionId]]
}

// The diff can be computed before a pending command, such as loading, updates the
// state. Rendering marks the latest state as rendered, so also include everything
// that changed since the last render, not only the requested diff.
const getRenderDiff = (oldState: SourceControlState, newState: SourceControlState, diffResult: readonly number[]): readonly number[] => {
  const currentDiff = Diff.diff(oldState, newState)
  if (currentDiff.every((item) => diffResult.includes(item))) {
    return diffResult
  }
  const combined = new Set([...diffResult, ...currentDiff])
  const others = diffResult.filter((item) => !DiffModules.numbers.includes(item))
  // Keep the order of the diff modules, so that the dom is rendered before the input value.
  const ordered = DiffModules.numbers.filter((item) => combined.has(item))
  return [...others, ...ordered]
}

export const render2 = (uid: number, diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  const { newState, oldState } = SourceControlStates.get(uid)
  SourceControlStates.set(uid, newState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, getRenderDiff(oldState, newState, diffResult))
  if (!RendererProcess.isConnected()) {
    return commands
  }
  return renderDirect(uid, commands)
}
