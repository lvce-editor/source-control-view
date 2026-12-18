import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getHeaderHeight } from '../GetHeaderHeight/GetHeaderHeight.ts'
import { keepNewerGroups } from '../KeepNewerGroups/KeepNewerGroups.ts'

export const { clear, dispose, get, getCommandIds, registerCommands, set, wrapAsyncCommand, wrapGetter } =
  ViewletRegistry.create<SourceControlState>()

// Edits of the commit message do not depend on the provider state and must not be
// lost when providers finish loading or the workspace changes during a command.
const inputKeys = ['history', 'historyDraft', 'historyIndex', 'inputBoxHeight', 'inputMessage', 'inputSource', 'inputValue'] as const

const applyInputChanges = (current: SourceControlState, changes: Partial<SourceControlState>): SourceControlState => {
  const inputChanges = Object.fromEntries(inputKeys.filter((key) => key in changes).map((key) => [key, changes[key]]))
  if (Object.keys(inputChanges).length === 0) {
    return current
  }
  const next = { ...current, ...inputChanges }
  const { buttonBlockHeight, inputBoxHeight, inputPaddingBlock, sourceControlButtons } = next
  return {
    ...next,
    headerHeight: getHeaderHeight(inputBoxHeight, sourceControlButtons, inputPaddingBlock, buttonBlockHeight),
  }
}

export const wrapCommand = (fn: ViewletRegistry.Fn<SourceControlState>): ViewletRegistry.WrappedFn =>
  wrapAsyncCommand(async (context, ...args) => {
    const state = context.getState()
    const { enabledProviderIds, progressRequestId, workspaceUri } = state
    const result = await fn(state, ...args)
    if (result === state) {
      return
    }
    const changes = Object.fromEntries(
      Object.entries(result).filter(([key, value]: readonly [string, unknown]) => value !== state[key as keyof SourceControlState]),
    )
    await context.updateState((current) => {
      const { enabledProviderIds: currentProviderIds } = current
      // Reloading can allocate an equivalent provider list while a command is pending.
      const sameProviders =
        currentProviderIds.length === enabledProviderIds.length && currentProviderIds.every((id, index) => id === enabledProviderIds[index])
      if (!sameProviders || current.workspaceUri !== workspaceUri) {
        return applyInputChanges(current, changes)
      }
      return {
        ...current,
        ...keepNewerGroups(current, changes),
        inProgress: (current.progressRequestId === progressRequestId ? result : current).inProgress,
        progressRequestId: current.progressRequestId,
      }
    })
  })
