import { DirentType, MenuItemFlags, PlatformType } from '@lvce-editor/constants'
import type { ContextMenuProps } from '../ContextMenuProps/ContextMenuProps.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getContextId } from '../GetContextId/GetContextId.ts'
import { getMenuEntries } from '../GetMenuEntries/GetMenuEntries.ts'
import { getMenuEntriesMoreActions } from '../GetMenuEntriesMoreActions/GetMenuEntriesMoreActions.ts'

export const getMenuEntries2 = (state: SourceControlState, props: ContextMenuProps): readonly MenuEntry[] => {
  if (props.subMenu === 'moreActions') {
    return getMenuEntriesMoreActions(state)
  }
  const { actionsCache, items, platform } = state
  const { index } = props
  if (index < 0 || index >= items.length) {
    return []
  }
  const item = items[index]
  // Only file rows get file-scoped built-in entries. Folder rows and group headers get contributed folder/group actions.
  const entries = item.type === DirentType.File ? getMenuEntries(props.uri, platform !== PlatformType.Web) : []
  const actions = actionsCache[getContextId(item.groupId, item.type, item.directory)] || []
  // Tree folder rows carry `directory` and an empty `file`; their actions must receive the folder path.
  const path = item.file || item.directory || ''
  const contributed = actions
    .filter((action) => entries.every((entry) => entry.label !== action.label))
    .map((action): MenuEntry => ({
      args: [path, item.groupId, action.command],
      command: 'Source Control.executeMenuAction',
      flags: MenuItemFlags.None,
      id: action.command,
      label: action.label,
    }))
  return [...entries, ...contributed]
}
