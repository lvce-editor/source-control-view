import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { executeCommandForApplication } from '../ExtensionHostCommand/ExtensionHostCommand.ts'
import { getContextId } from '../GetContextId/GetContextId.ts'
import { refresh } from '../Refresh/Refresh.ts'

export const executeMenuAction = async (state: SourceControlState, file: string, groupId: string, command: string): Promise<SourceControlState> => {
  const { actionsCache, applicationId, assetDir, items, platform } = state
  // Folder rows are addressed by their directory path (file is empty); file rows by file; group headers by an empty path.
  const item = items.find((item) => (item.file || item.directory || '') === file && item.groupId === groupId)
  if (!item || !actionsCache[getContextId(item.groupId, item.type, item.directory)]?.some((action) => action.command === command)) {
    return state
  }
  await executeCommandForApplication(applicationId, command, assetDir, platform, file)
  return refresh(state)
}
