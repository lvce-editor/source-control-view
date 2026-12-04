import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as FileSystem from '../FileSystem/FileSystem.ts'
import { openDiffEditor } from '../OpenDiffEditor/OpenDiffEditor.ts'
import * as SourceControl from '../SourceControl/SourceControl.ts'

export const handleClickFile = async (state: SourceControlState, item: Pick<DisplayItem, 'file'>): Promise<SourceControlState> => {
  const { applicationId, assetDir, enabledProviderIds, inlineDiffEditorBreakpoint, platform, root, width } = state
  const providerId = enabledProviderIds[0]
  const absolutePath = `${root}/${item.file}`
  // TODO handle error
  const [fileBefore] = await Promise.all([
    SourceControl.getFileBefore(providerId, item.file, assetDir, platform, applicationId),
    FileSystem.readFile(absolutePath, 'utf8', applicationId),
  ])

  // TODO diff editor should determine width by itself
  await openDiffEditor(fileBefore, absolutePath, width, inlineDiffEditorBreakpoint, applicationId)
  return state
}
