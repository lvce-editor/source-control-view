import { test, expect } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleItem } from '../src/parts/VisibleItem/VisibleItem.ts'
import { createItemDirectory } from '../src/parts/CreateItemDirectory/CreateItemDirectory.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'

test('createItemDirectory - basic directory', () => {
  const item: VisibleItem = {
    badgeCount: 0,
    buttons: [],
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'test',
    fileIcon: '',
    groupId: 'test',
    icon: 'Directory',
    indent: 0,
    index: 0,
    label: 'test',
    posInSet: 1,
    setSize: 2,
    type: DirentType.Directory,
  }
  const result = createItemDirectory(item)
  expect(result).toStrictEqual([
    {
      ariaExpanded: false,
      ariaPosInSet: 1,
      ariaSelected: undefined,
      ariaSetSize: 2,
      childCount: 3,
      className: 'TreeItem Indent-0 IndentRight-12',
      'data-index': 0,
      id: undefined,
      onClick: DomEventListenerFunctions.HandleClickAt,
      role: 'treeitem',
      type: VirtualDomElements.Div,
    },
    {
      childCount: 0,
      className: 'Chevron MaskIconDirectory',
      type: 4,
    },
    {
      childCount: 1,
      className: 'Label Grow',
      type: 4,
    },
    {
      childCount: 0,
      text: 'test',
      type: 12,
    },
    {
      childCount: 0,
      className: 'SourceControlButtons',
      type: 4,
    },
    {
      childCount: 1,
      className: 'Badge SourceControlBadge',
      type: 4,
    },
    {
      childCount: 0,
      text: '0',
      type: 12,
    },
  ])
})

test('createItemDirectory - expanded directory with badge and buttons', () => {
  const item: VisibleItem = {
    badgeCount: 1,
    buttons: [
      {
        command: 'delete',
        icon: 'delete',
        label: 'Delete',
      },
    ],
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: 'test',
    fileIcon: 'Directory',
    groupId: 'test',
    icon: 'Directory',
    indent: 0,
    index: 3,
    label: 'test',
    posInSet: 1,
    setSize: 2,
    type: DirentType.DirectoryExpanded,
  }
  const result = createItemDirectory(item)
  expect(result).toStrictEqual([
    {
      ariaExpanded: true,
      ariaPosInSet: 1,
      ariaSelected: undefined,
      ariaSetSize: 2,
      childCount: 5,
      className: 'TreeItem Indent-0 IndentRight-12',
      'data-index': 3,
      id: undefined,
      onClick: DomEventListenerFunctions.HandleClickAt,
      role: 'treeitem',
      type: 4,
    },
    {
      childCount: 0,
      className: 'Chevron MaskIconDirectory',
      type: 4,
    },
    {
      childCount: 0,
      className: 'FileIcon',
      role: 'none',
      src: 'Directory',
      type: VirtualDomElements.Img,
    },
    {
      childCount: 1,
      className: 'Label Grow',
      type: 4,
    },
    {
      childCount: 0,
      text: 'test',
      type: 12,
    },
    {
      childCount: 1,
      className: 'SourceControlButtons',
      type: 4,
    },
    {
      ariaLabel: 'Delete',
      childCount: 1,
      className: 'SourceControlButton',
      name: 'Delete',
      title: 'Delete',
      type: 1,
    },
    {
      childCount: 0,
      // cspell:disable-next-line
      className: 'MaskIcon MaskIcondelete',
      role: 'none',
      type: 8,
    },
    {
      childCount: 1,
      className: 'Badge SourceControlBadge',
      type: 4,
    },
    {
      childCount: 0,
      text: '1',
      type: 12,
    },
  ])
})

test('createItemDirectory - tree folder renders its folder icon after the chevron', () => {
  const item: VisibleItem = {
    badgeCount: 0,
    buttons: [],
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    depth: 0,
    detail: '',
    directory: 'src',
    file: '',
    fileIcon: '/icons/folder_type_src.svg',
    groupId: 'changes',
    icon: 'ChevronRight',
    indent: 0,
    index: 0,
    label: 'src',
    posInSet: 1,
    setSize: 1,
    type: DirentType.Directory,
  }
  const result = createItemDirectory(item)
  expect(result[0].childCount).toBe(3)
  expect(result[1]).toStrictEqual({
    childCount: 0,
    className: 'Chevron MaskIconChevronRight',
    type: VirtualDomElements.Div,
  })
  expect(result[2]).toStrictEqual({
    childCount: 0,
    className: 'FileIcon',
    role: 'none',
    src: '/icons/folder_type_src.svg',
    type: VirtualDomElements.Img,
  })
  expect(result[3]).toStrictEqual({
    childCount: 1,
    className: 'Label Grow',
    type: VirtualDomElements.Div,
  })
  expect(result.some((node) => node.className === 'Badge SourceControlBadge')).toBe(false)
})

test('createItemDirectory - tree folder row renders no badge even with a nonzero count', () => {
  const item: VisibleItem = {
    badgeCount: 3,
    buttons: [
      {
        command: 'delete',
        icon: 'delete',
        label: 'Delete',
      },
    ],
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    depth: 1,
    detail: '',
    directory: 'src/parts',
    file: '',
    fileIcon: '',
    groupId: 'changes',
    icon: 'ChevronDown',
    indent: 1,
    index: 0,
    label: 'parts',
    posInSet: 1,
    setSize: 1,
    type: DirentType.DirectoryExpanded,
  }
  const result = createItemDirectory(item)
  // chevron, label, buttons container: no badge child
  expect(result[0].childCount).toBe(3)
  expect(result.some((node) => node.className === 'Badge SourceControlBadge')).toBe(false)
  expect(result).toHaveLength(7)
})

test('createItemDirectory - group header keeps its badge when the count is zero', () => {
  const item: VisibleItem = {
    badgeCount: 0,
    buttons: [],
    decorationIcon: '',
    decorationIconTitle: '',
    decorationStrikeThrough: false,
    detail: '',
    file: '',
    fileIcon: '',
    groupId: 'changes',
    icon: 'ChevronDown',
    indent: 0,
    index: 0,
    label: 'Changes',
    posInSet: 1,
    setSize: 1,
    type: DirentType.DirectoryExpanded,
  }
  const result = createItemDirectory(item)
  expect(result[0].childCount).toBe(3)
  expect(result.at(-2)).toStrictEqual({
    childCount: 1,
    className: 'Badge SourceControlBadge',
    type: VirtualDomElements.Div,
  })
  expect(result.at(-1)).toStrictEqual({
    childCount: 0,
    text: '0',
    type: 12,
  })
})
