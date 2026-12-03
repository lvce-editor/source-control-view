import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { executeCommandForApplication } from '../ExtensionHostCommand/ExtensionHostCommand.ts'
import { loadContent } from '../LoadContent/LoadContent.ts'

export const handleEmptyActionClick = async (state: SourceControlState, command: string): Promise<SourceControlState> => {
  const { applicationId, assetDir, emptyActions, loading, platform, workspaceUri } = state
  if (loading || !workspaceUri || emptyActions.every((action) => action.command !== command)) {
    return state
  }
  await executeCommandForApplication(applicationId, command, assetDir, platform, { uri: workspaceUri })
  return loadContent(state, {})
}
