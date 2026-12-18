import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { openUri } from '../OpenUri/OpenUri.ts'
import { showWarningNotification } from '../ShowWarningNotification/ShowWarningNotification.ts'
import { getFileBefore } from '../SourceControl/SourceControl.ts'
import * as SourceControlStrings from '../SourceControlStrings/SourceControlStrings.ts'
import * as Workspace from '../Workspace/Workspace.ts'

export const openFileHead = async (state: SourceControlState, uri: string): Promise<SourceControlState> => {
  const { applicationId, assetDir, enabledProviderIds, items, platform, root } = state
  const item = items.find((item) => `${root}/${item.file}` === uri)
  if (!item || enabledProviderIds.length === 0) {
    return state
  }
  // Deleted files have no HEAD version to show. Like VS Code, warn instead of opening an empty document.
  if (item.decorationStrikeThrough) {
    await showWarningNotification(SourceControlStrings.headVersionNotAvailable(Workspace.pathBaseName(item.file)), applicationId)
    return state
  }
  const before = await getFileBefore(enabledProviderIds[0], item.file, assetDir, platform, applicationId)
  await openUri(`data://${before}`, applicationId)
  return state
}
