import { expect, test } from '@jest/globals'
import { DirentType } from '@lvce-editor/constants'
import type { ActionButton } from '../src/parts/ActionButton/ActionButton.ts'
import { getButtonsVirtualDom } from '../src/parts/GetButtonsVirtualDom/GetButtonsVirtualDom.ts'
import { getVisibleSourceControlItems } from '../src/parts/GetVisibleSourceControlItems/GetVisibleSourceControlItems.ts'

test('getVisibleSourceControlItems - empty items', () => {
  const items: readonly [] = []
  const minLineY = 0
  const maxLineY = 0
  const actionsCache = {}
  const fileIconCache = {}
  const result = getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache)
  expect(result).toStrictEqual([])
})

test.each([{ actions: [] }, { actions: [{ command: 'git.addToGitignore', icon: 'ignore', label: 'Add to Gitignore' }] }])(
  'getVisibleSourceControlItems - renders no empty inline toolbar for %j',
  ({ actions }: Readonly<{ actions: readonly ActionButton[] }>) => {
    const items = [
      {
        badgeCount: 0,
        decorationIcon: '',
        decorationIconTitle: '',
        decorationStrikeThrough: false,
        detail: '',
        file: 'test.txt',
        groupId: 'test',
        icon: '',
        label: 'test.txt',
        posInSet: 1,
        setSize: 1,
        type: DirentType.File,
      },
    ]
    const [item] = getVisibleSourceControlItems(items, 0, 1, { 'test-item': actions }, {})
    expect(getButtonsVirtualDom(item.buttons)).toStrictEqual([])
  },
)

test('getVisibleSourceControlItems - single item', () => {
  const items = [
    {
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      detail: '',
      file: 'test.txt',
      groupId: 'test',
      icon: '',
      label: 'test.txt',
      posInSet: 1,
      setSize: 1,
      type: DirentType.File,
    },
  ]
  const minLineY = 0
  const maxLineY = 1
  const actionsCache = {
    'test-item': [
      {
        command: 'test.command',
        icon: 'test',
        id: 'test',
        label: 'Test',
      },
    ],
  }
  const fileIconCache = {
    'test.txt': 'file-icon',
  }
  const result = getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache)
  expect(result).toStrictEqual([
    {
      ...items[0],
      buttons: actionsCache['test-item'],
      fileIcon: 'file-icon',
      indent: 16,
      index: 0,
      selected: false,
    },
  ])
})

test('getVisibleSourceControlItems - hides Add to Gitignore from inline actions', () => {
  const items = [
    {
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      detail: '',
      file: 'test.txt',
      groupId: 'test',
      icon: '',
      label: 'test.txt',
      posInSet: 1,
      setSize: 1,
      type: DirentType.File,
    },
  ]
  const actionsCache = {
    'test-item': [
      { command: 'git.addToGitignore', icon: 'ignore', id: 'ignore', label: 'Add to Gitignore' },
      { command: 'git.stage', icon: 'stage', id: 'stage', label: 'Stage' },
    ],
  }

  const result = getVisibleSourceControlItems(items, 0, 1, actionsCache, {})

  expect(result[0].buttons).toStrictEqual([actionsCache['test-item'][1]])
  expect(actionsCache['test-item']).toHaveLength(2)
})

test('getVisibleSourceControlItems - multiple items', () => {
  const items = [
    {
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      detail: '',
      file: 'test1.txt',
      groupId: 'test1',
      icon: '',
      label: 'test1.txt',
      posInSet: 1,
      setSize: 2,
      type: DirentType.File,
    },
    {
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      detail: '',
      file: 'test2.txt',
      groupId: 'test2',
      icon: '',
      label: 'test2.txt',
      posInSet: 2,
      setSize: 2,
      type: DirentType.File,
    },
  ]
  const minLineY = 0
  const maxLineY = 2
  const actionsCache = {
    'test1-item': [
      {
        command: 'test1.command',
        icon: 'test1',
        id: 'test1',
        label: 'Test1',
      },
    ],
    'test2-item': [
      {
        command: 'test2.command',
        icon: 'test2',
        id: 'test2',
        label: 'Test2',
      },
    ],
  }
  const fileIconCache = {
    'test1.txt': 'file-icon1',
    'test2.txt': 'file-icon2',
  }
  const result = getVisibleSourceControlItems(items, minLineY, maxLineY, actionsCache, fileIconCache)
  expect(result).toStrictEqual([
    {
      ...items[0],
      buttons: actionsCache['test1-item'],
      fileIcon: 'file-icon1',
      indent: 16,
      index: 0,
      selected: false,
    },
    {
      ...items[1],
      buttons: actionsCache['test2-item'],
      fileIcon: 'file-icon2',
      indent: 16,
      index: 1,
      selected: false,
    },
  ])
})

test('getVisibleSourceControlItems - uses the full path for file icons', () => {
  const items = [
    {
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      detail: '',
      file: '/one/file.txt',
      groupId: 'test1',
      icon: '',
      label: 'file.txt',
      posInSet: 1,
      setSize: 2,
      type: DirentType.File,
    },
    {
      badgeCount: 0,
      decorationIcon: '',
      decorationIconTitle: '',
      decorationStrikeThrough: false,
      detail: '',
      file: '/two/file.txt',
      groupId: 'test2',
      icon: '',
      label: 'file.txt',
      posInSet: 2,
      setSize: 2,
      type: DirentType.File,
    },
  ]
  const result = getVisibleSourceControlItems(
    items,
    0,
    2,
    {},
    {
      '/one/file.txt': 'file-icon1',
      '/two/file.txt': 'file-icon2',
    },
  )
  expect(result.map((item) => item.fileIcon)).toStrictEqual(['file-icon1', 'file-icon2'])
})
