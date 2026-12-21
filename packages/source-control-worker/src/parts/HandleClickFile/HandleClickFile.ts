import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { Group } from '../Group/Group.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { openDiffEditor } from '../OpenDiffEditor/OpenDiffEditor.ts'

const indexGroupId = 'index'

// A file with staged and unstaged changes is listed in the staged group and in another group.
const hasStagedChanges = (allGroups: readonly Group[], file: string, groupId: string): boolean => {
  if (groupId === indexGroupId) {
    return false
  }
  return allGroups.some((group) => group.id === indexGroupId && group.items.some((item) => item.file === file))
}

export const handleClickFile = async (
  state: SourceControlState,
  item: Pick<DisplayItem, 'file'> & Partial<Pick<DisplayItem, 'decorationStrikeThrough' | 'groupId'>>,
): Promise<SourceControlState> => {
  const { allGroups, applicationId, enabledProviderIds, root } = state
  const [providerId = ''] = enabledProviderIds
  const groupId = item.groupId || ''
  // Added and untracked files have no HEAD version: the provider returns an empty left side.
  await openDiffEditor(
    {
      deleted: Boolean(item.decorationStrikeThrough),
      file: item.file,
      groupId,
      hasStagedChanges: hasStagedChanges(allGroups, item.file, groupId),
      providerId,
      root,
    },
    applicationId,
  )
  return state
}
