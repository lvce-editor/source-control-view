import { MenuEntryId } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as ContextMenu from '../ContextMenu/ContextMenu.ts'

export const handleMoreActions = async (state: SourceControlState): Promise<SourceControlState> => {
  const { id, width, x, y } = state
  await ContextMenu.show2(id, MenuEntryId.SourceControl, x + width - 28, y, {
    menuId: MenuEntryId.SourceControl,
    subMenu: 'moreActions',
  })
  return state
}
