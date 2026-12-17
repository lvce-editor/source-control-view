import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'
import { text } from '../VirtualDomHelpers/VirtualDomHelpers.ts'

const splitButtonSeparatorNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.SplitButtonSeparator,
  type: VirtualDomElements.Div,
}

const chevronDownNode: VirtualDomNode = {
  childCount: 0,
  className: MergeClassNames.mergeClassNames(ClassNames.MaskIcon, ClassNames.MaskIconChevronDown),
  type: VirtualDomElements.Div,
}

const splitButtonNode: VirtualDomNode = {
  childCount: 3,
  className: ClassNames.SplitButton,
  type: VirtualDomElements.Div,
}

const splitButtonContentNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.SplitButtonContent,
  tabIndex: 0,
  type: VirtualDomElements.Div,
}

const splitButtonDropDownNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.SplitButtonDropDown,
  tabIndex: 0,
  type: VirtualDomElements.Div,
}

export const getSplitButtonVirtualDom = (hasItems: boolean, splitButtonEnabled: boolean, buttonText: string): readonly VirtualDomNode[] => {
  if (!splitButtonEnabled || !hasItems) {
    return []
  }
  return [splitButtonNode, splitButtonContentNode, text(buttonText), splitButtonSeparatorNode, splitButtonDropDownNode, chevronDownNode]
}
