import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as FileSystem from '../FileSystem/FileSystem.ts'
import { openDiffEditor } from '../OpenDiffEditor/OpenDiffEditor.ts'
import * as SourceControl from '../SourceControl/SourceControl.ts'

export const handleClickFile = async (
  state: SourceControlState,
  item: Pick<DisplayItem, 'file'> & Partial<Pick<DisplayItem, 'decorationStrikeThrough'>>,
): Promise<SourceControlState> => {
  const { applicationId, assetDir, enabledProviderIds, platform, root } = state
  const providerId = enabledProviderIds[0]
  if (item.decorationStrikeThrough) {
    // Deleted files have no working tree version. Diff the HEAD version against an empty right side, like VS Code.
    // TODO handle error
    const fileBefore = await SourceControl.getFileBefore(providerId, item.file, assetDir, platform, applicationId)
    await openDiffEditor(fileBefore, 'untitled://', applicationId)
    return state
  }
  const absolutePath = `${root}/${item.file}`
  // Added and untracked files have no HEAD version: the provider returns an empty left side.
  // TODO handle error
  const [fileBefore] = await Promise.all([
    SourceControl.getFileBefore(providerId, item.file, assetDir, platform, applicationId),
    FileSystem.readFile(absolutePath, 'utf8', applicationId),
  ])

  await openDiffEditor(fileBefore, absolutePath, applicationId)
  return state
}
