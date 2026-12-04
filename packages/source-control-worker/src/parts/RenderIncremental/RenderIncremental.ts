import { diffTree } from '@lvce-editor/virtual-dom-worker'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { renderItems } from '../RenderItems/RenderItems.ts'

export const renderIncremental = (oldState: SourceControlState, newState: SourceControlState): RenderCommand => {
  if (oldState.loading !== newState.loading || oldState.workspaceUri !== newState.workspaceUri) {
    return renderItems(oldState, newState)
  }
  const oldDom = renderItems(oldState, oldState)[2]
  const newDom = renderItems(newState, newState)[2]
  const patches = diffTree(oldDom, newDom)
  const { id } = newState
  return ['Viewlet.setPatches', id, patches]
}
