import type { MenuEntryId } from '@lvce-editor/constants'

interface ContextMenuPropsBase {
  readonly menuId: number
}

interface ContextMenuPropsSourceControl extends ContextMenuPropsBase {
  readonly index: number
  readonly menuId: typeof MenuEntryId.SourceControl
  readonly subMenu?: undefined
  readonly uri: string
}

interface ContextMenuPropsSourceControlMoreActions extends ContextMenuPropsBase {
  readonly menuId: typeof MenuEntryId.SourceControl
  readonly subMenu: 'moreActions'
}

export type ContextMenuProps = ContextMenuPropsSourceControl | ContextMenuPropsSourceControlMoreActions
