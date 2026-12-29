import { getHeaderHeight } from '../GetHeaderHeight/GetHeaderHeight.ts'
import { withNewerGroups } from '../KeepNewerGroups/KeepNewerGroups.ts'
import { loadContent } from '../LoadContent/LoadContent.ts'
import * as PendingLoads from '../PendingLoads/PendingLoads.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

const loadContentAndUpdateState = SourceControlStates.wrapAsyncCommand(async (context, savedState: unknown) => {
  const state = context.getState()
  const { componentStateRevision, inputValue: initialInputValue, loading, progressRequestId } = state
  // The initial load starts from an empty input. A message entered before the load
  // started is newer than the saved or default message and must be kept.
  const previousInputValue = loading ? '' : initialInputValue
  const loaded = await loadContent(state, savedState)
  await context.updateState((current) => {
    if (current.componentStateRevision !== componentStateRevision) {
      return current
    }
    const sameProviders =
      current.enabledProviderIds.length === loaded.enabledProviderIds.length &&
      current.enabledProviderIds.every((id, index) => id === loaded.enabledProviderIds[index])
    const loadedState = {
      ...withNewerGroups(current, loaded),
      inProgress: (sameProviders && current.progressRequestId !== progressRequestId ? current : loaded).inProgress,
      progressRequestId: current.progressRequestId,
    }
    if (loading && current.inputValue === previousInputValue) {
      return loadedState
    }
    const { inputBoxHeight, inputMessage, inputSource, inputValue } = current
    const { buttonBlockHeight, inputPaddingBlock, sourceControlButtons } = loadedState
    return {
      ...loadedState,
      headerHeight: getHeaderHeight(inputBoxHeight, sourceControlButtons, inputPaddingBlock, buttonBlockHeight),
      inputBoxHeight,
      inputMessage,
      inputSource,
      inputValue,
    }
  })
})

export const loadContentCommand = (uid: number, savedState: unknown): Promise<void> => {
  return PendingLoads.trackLoad(uid, () => loadContentAndUpdateState(uid, savedState))
}
