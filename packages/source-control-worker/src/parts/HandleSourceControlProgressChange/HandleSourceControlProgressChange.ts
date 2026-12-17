import * as SourceControl from '../SourceControl/SourceControl.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

export const handleSourceControlProgressChange = SourceControlStates.wrapAsyncCommand(async (context) => {
  const { applicationId, assetDir, enabledProviderIds, platform, progressRequestId, workspaceUri } = await context.updateState((current) => ({
    ...current,
    progressRequestId: current.progressRequestId + 1,
  }))
  const inProgress = await SourceControl.getProgress(enabledProviderIds, assetDir, platform, applicationId)
  await context.updateState((current) => {
    if (
      current.progressRequestId !== progressRequestId ||
      current.workspaceUri !== workspaceUri ||
      current.enabledProviderIds !== enabledProviderIds
    ) {
      return current
    }
    return { ...current, inProgress }
  })
})
