import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleItem } from '../src/parts/VisibleItem/VisibleItem.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { createItemOther } from '../src/parts/CreateItemOther/CreateItemOther.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getLabelClassName } from '../src/parts/GetLabelClassName/GetLabelClassName.ts'

const createItem = (overrides: Partial<VisibleItem> = {}): VisibleItem => ({
  badgeCount: 0,
  buttons: [],
  decorationIcon: '',
  decorationIconTitle: '',
  decorationStrikeThrough: false,
  detail: '',
  file: 'src/index.ts',
  fileIcon: '',
  groupId: 'changes',
  icon: '',
  indent: 0,
  index: 0,
  label: 'index.ts',
  posInSet: 1,
  setSize: 1,
  type: DirentType.File,
  ...overrides,
})

test('createItemOther - without file icon', () => {
  const dom = createItemOther(createItem())
  expect(dom[0].childCount).toBe(2)
  expect(dom[1]).toStrictEqual({
    childCount: 1,
    className: getLabelClassName(false),
    type: VirtualDomElements.Div,
  })
})

test('createItemOther - with file icon', () => {
  const dom = createItemOther(createItem({ fileIcon: '/icons/ts.svg' }))
  expect(dom[0].childCount).toBe(3)
  expect(dom[1]).toStrictEqual(expect.objectContaining({ src: '/icons/ts.svg', type: VirtualDomElements.Img }))
})

test('createItemOther - with chevron icon', () => {
  const dom = createItemOther(createItem({ fileIcon: '/icons/ts.svg', icon: ClassNames.ChevronRight }))
  expect(dom[0].childCount).toBe(3)
  expect(dom[1]).toStrictEqual(expect.objectContaining({ childCount: 1, className: ClassNames.Chevron }))
  expect(dom).not.toContainEqual(expect.objectContaining({ src: '/icons/ts.svg' }))
})

test('createItemOther - with detail', () => {
  const dom = createItemOther(createItem({ detail: 'src' }))
  expect(dom[1].childCount).toBe(2)
  expect(dom).toContainEqual({ childCount: 1, className: ClassNames.LabelDetail, type: VirtualDomElements.Span })
  expect(dom).toContainEqual(expect.objectContaining({ text: 'src', type: VirtualDomElements.Text }))
})

test('createItemOther - focused item uses the focused id', () => {
  const dom = createItemOther(createItem({ focused: true }))
  expect(dom[0].id).toBeDefined()
})

test('createItemOther - row renders its absolute index and handles its own clicks', () => {
  const dom = createItemOther(createItem({ index: 7 }))
  expect(dom[0]).toStrictEqual(expect.objectContaining({ 'data-index': 7, onClick: DomEventListenerFunctions.HandleClickAt }))
})
