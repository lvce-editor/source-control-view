import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

const isSourceControlState = (state: unknown): state is SourceControlState => {
  return Boolean(state) && typeof state === 'object' && !Array.isArray(state)
}

const applyComponentState = (currentState: SourceControlState, state: unknown): SourceControlState => {
  if (!isSourceControlState(state)) {
    throw new TypeError('Source Control state must be an object')
  }
  const { id } = state
  const { id: currentId } = currentState
  if (id !== currentId) {
    throw new Error(`Source Control state id must remain ${currentId}`)
  }
  return { ...state, componentStateRevision: currentState.componentStateRevision + 1 }
}

export const setComponentState = SourceControlStates.wrapCommand(applyComponentState)
