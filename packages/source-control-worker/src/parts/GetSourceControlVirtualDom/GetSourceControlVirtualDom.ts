import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ActionButton } from '../ActionButton/ActionButton.ts'
import type { EmptyAction } from '../GetSourceControlEmptyState/GetSourceControlEmptyState.ts'
import type { VisibleItem } from '../VisibleItem/VisibleItem.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetProgressVirtualDom from '../GetProgressVirtualDom/GetProgressVirtualDom.ts'
import * as GetSourceControlButtonVirtualDom from '../GetSourceControlButtonVirtualDom/GetSourceControlButtonVirtualDom.ts'
import * as GetSourceControlHeaderVirtualDom from '../GetSourceControlHeaderVirtualDom/GetSourceControlHeaderVirtualDom.ts'
import * as GetSourceControlListVirtualDom from '../GetSourceControlListVirtualDom/GetSourceControlListVirtualDom.ts'
import * as GetSourceControlWelcomeVirtualDom from '../GetSourceControlWelcomeVirtualDom/GetSourceControlWelcomeVirtualDom.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'
import { text } from '../VirtualDomHelpers/VirtualDomHelpers.ts'

const className = MergeClassNames.mergeClassNames(ClassNames.Viewlet, ClassNames.SourceControl)

const messageNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.Message,
  type: VirtualDomElements.Div,
}

export const getSourceControlVirtualDom = (
  items: readonly VisibleItem[],
  buttons: readonly ActionButton[],
  disabled: boolean,
  placeholder: string,
  inputMessage: string,
  message: string,
  loading: boolean,
  scrollBarHeight: number,
  scrollBarActive: boolean,
  inputActions: readonly ActionButton[] = [],
  inProgress = false,
  focus = 0,
  focusedIndex = -1,
  noWorkspace = false,
  isWide = false,
  emptyActions: readonly EmptyAction[] = [],
): readonly VirtualDomNode[] => {
  if (noWorkspace) {
    return GetSourceControlWelcomeVirtualDom.getSourceControlWelcomeVirtualDom(isWide)
  }
  if (message && emptyActions.length > 0) {
    return GetSourceControlWelcomeVirtualDom.getSourceControlEmptyActionVirtualDom(isWide, message, emptyActions)
  }
  const dom: VirtualDomNode[] = [
    {
      ariaBusy: loading || inProgress,
      childCount: (message ? 1 : 2 + buttons.length) + (loading || inProgress ? 1 : 0),
      className: className,
      onContextMenu: DomEventListenerFunctions.HandleContextMenu,
      onMouseOver: DomEventListenerFunctions.HandleMouseOver,
      onWheel: DomEventListenerFunctions.HandleWheel,
      tabIndex: 0,
      type: VirtualDomElements.Div,
    },
  ]
  if (loading || inProgress) {
    dom.push(...GetProgressVirtualDom.getProgressVirtualDom())
  }
  if (message) {
    dom.push(messageNode, text(message))
    return dom
  }
  dom.push(...GetSourceControlHeaderVirtualDom.getSourceControlHeaderVirtualDom(placeholder, inputMessage, inputActions))
  for (const button of buttons) {
    dom.push(...GetSourceControlButtonVirtualDom.getSourceControlButtonVirtualDom(button, disabled))
  }
  dom.push(...GetSourceControlListVirtualDom.getSourceControlListVirtualDom(items, scrollBarHeight, scrollBarActive, focus, focusedIndex))
  return dom
}
