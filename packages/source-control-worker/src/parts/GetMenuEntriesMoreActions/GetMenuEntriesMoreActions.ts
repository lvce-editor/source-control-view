import { MenuItemFlags, ViewMode } from '@lvce-editor/constants'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as Strings from '../SourceControlStrings/SourceControlStrings.ts'

export const getMenuEntriesMoreActions = (state: SourceControlState): readonly MenuEntry[] => {
  const { viewMode } = state
  if (viewMode === ViewMode.Tree) {
    return [{ command: 'Source Control.viewAsList', flags: MenuItemFlags.None, id: 'viewAsList', label: Strings.viewAsList() }]
  }
  return [{ command: 'Source Control.viewAsTree', flags: MenuItemFlags.None, id: 'viewAsTree', label: Strings.viewAsTree() }]
}
