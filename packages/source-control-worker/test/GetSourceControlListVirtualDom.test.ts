import { expect, test } from '@jest/globals'
import { DirentType, WhenExpression } from '@lvce-editor/constants'
import { getSourceControlListVirtualDom } from '../src/parts/GetSourceControlListVirtualDom/GetSourceControlListVirtualDom.ts'

test('the focused empty source control tree receives the focus outline', () => {
  const result = getSourceControlListVirtualDom([], 0, false, WhenExpression.FocusSourceControlList, -1)
  expect(result[1]).toStrictEqual(
    expect.objectContaining({
      ariaActiveDescendant: undefined,
      className: 'ListItems SourceControlItems FocusOutline',
    }),
  )
})

test('the focused source control tree points at its active item', () => {
  const result = getSourceControlListVirtualDom([], 0, false, WhenExpression.FocusSourceControlList, 0)
  expect(result[1]).toStrictEqual(
    expect.objectContaining({
      ariaActiveDescendant: 'SourceControlTreeItemFocused',
      className: 'ListItems SourceControlItems',
    }),
  )
})

test('the focused source control tree points at its selected item', () => {
  const item = {
    badgeCount: 0,
    buttons: [],
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'a.txt',
    fileIcon: '',
    focused: true,
    groupId: 'changes',
    icon: '',
    indent: 0,
    index: 0,
    label: 'a.txt',
    posInSet: 1,
    selected: true,
    setSize: 1,
    type: DirentType.File,
  }
  const result = getSourceControlListVirtualDom([item], 0, false, WhenExpression.FocusSourceControlList, 0)
  expect(result[1]).toStrictEqual(expect.objectContaining({ ariaActiveDescendant: 'TreeItemActive' }))
})

test('an unfocused source control tree has no active descendant', () => {
  const result = getSourceControlListVirtualDom([], 20, true, 0, 0)
  expect(result[0].childCount).toBe(2)
  expect(result[1]).toStrictEqual(expect.objectContaining({ ariaActiveDescendant: undefined, className: 'ListItems SourceControlItems' }))
})

test('the list container leaves click handling to the rows', () => {
  const result = getSourceControlListVirtualDom([], 0, false, 0, 0)
  expect(result[1].onClick).toBeUndefined()
})
