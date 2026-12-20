import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { openDiffEditor } from '../OpenDiffEditor/OpenDiffEditor.ts'

export const handleClickFile = async (
  state: SourceControlState,
  item: Pick<DisplayItem, 'file'> & Partial<Pick<DisplayItem, 'decorationStrikeThrough' | 'groupId'>>,
): Promise<SourceControlState> => {
  const { applicationId, enabledProviderIds, root } = state
  const [providerId = ''] = enabledProviderIds
  // Added and untracked files have no HEAD version: the provider returns an empty left side.
  await openDiffEditor(
    {
      deleted: Boolean(item.decorationStrikeThrough),
      file: item.file,
      groupId: item.groupId || '',
      providerId,
      root,
    },
    applicationId,
  )
  return state
}
