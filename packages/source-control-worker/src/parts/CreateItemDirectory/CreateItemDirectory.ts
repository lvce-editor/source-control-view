import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { DirentType } from '@lvce-editor/constants'
import { AriaRoles, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleItem } from '../VisibleItem/VisibleItem.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as GetBadgeVirtualDom from '../GetBadgeVirtualDom/GetBadgeVirtualDom.ts'
import { getButtonsVirtualDom } from '../GetButtonsVirtualDom/GetButtonsVirtualDom.ts'
import * as GetFileIconVirtualDom from '../GetFileIconVirtualDom/GetFileIconVirtualDom.ts'
import { getLabelClassName } from '../GetLabelClassName/GetLabelClassName.ts'
import { getSourceControlItemId } from '../GetSourceControlItemId/GetSourceControlItemId.ts'
import { getTreeItemClassName } from '../GetTreeItemClassName/GetTreeItemClassName.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'
import { text } from '../VirtualDomHelpers/VirtualDomHelpers.ts'

export const createItemDirectory = (item: VisibleItem): readonly VirtualDomNode[] => {
  const { badgeCount, buttons, decorationStrikeThrough, fileIcon, focused, icon, indent, label, posInSet, selected, setSize, type } = item
  const labelClassName = getLabelClassName(decorationStrikeThrough)
  const buttonsDom = getButtonsVirtualDom(buttons)
  const hasButtons = buttons.length
  const treeItemClassName = getTreeItemClassName(indent, selected || focused)
  const fileIconDom = fileIcon ? [GetFileIconVirtualDom.getFileIconVirtualDom(fileIcon)] : []
  return [
    {
      ariaExpanded: type === DirentType.DirectoryExpanded,
      ariaPosInSet: posInSet,
      ariaSelected: selected,
      ariaSetSize: setSize,
      childCount: 3 + fileIconDom.length + (hasButtons ? 1 : 0),
      className: treeItemClassName,
      id: getSourceControlItemId(selected, focused),
      role: AriaRoles.TreeItem,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: MergeClassNames.mergeClassNames(ClassNames.Chevron, `MaskIcon${icon}`),
      type: VirtualDomElements.Div,
    },
    ...fileIconDom,
    {
      childCount: 1,
      className: labelClassName,
      type: VirtualDomElements.Div,
    },
    text(label),
    ...buttonsDom,
    ...GetBadgeVirtualDom.getBadgeVirtualDom(badgeCount),
  ]
}
