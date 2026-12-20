import { DirentType } from '@lvce-editor/constants'
import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { GroupItem } from '../Group/Group.ts'
import { getActualDecorationIcon } from '../GetActualDecorationIcon/GetActualDecorationIcon.ts'
import { getDirectoryKey } from '../GetDisplayItemsGroup/GetDisplayItemsGroup.ts'
import * as IconTheme from '../IconTheme/IconTheme.ts'
import * as Workspace from '../Workspace/Workspace.ts'

const getFileDisplayItem = (item: GroupItem, groupId: string, depth: number, iconDefinitions: readonly string[]): DisplayItem => {
  const { file, icon, iconTitle, strikeThrough } = item
  return {
    badgeCount: 0,
    decorationIcon: getActualDecorationIcon(iconDefinitions, icon),
    decorationIconTitle: iconTitle,
    decorationStrikeThrough: strikeThrough,
    depth,
    detail: '',
    file,
    groupId,
    icon: IconTheme.getFileIcon({ name: file }),
    label: Workspace.pathBaseName(file),
    posInSet: 1,
    setSize: 1,
    type: DirentType.File,
  }
}

const addDirectoryDisplayItems = (
  // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- this helper incrementally builds the display rows and directory set
  displayItems: DisplayItem[],
  // eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types -- this helper incrementally builds the display rows and directory set
  directories: Set<string>,
  parts: readonly string[],
  groupId: string,
  expandedGroups: Readonly<Record<string, boolean>>,
  baseItem: DisplayItem,
  file: string,
): boolean => {
  let directory = file.startsWith('/') ? '/' : ''
  for (let i = 0; i < parts.length - 1; i++) {
    directory += `${directory && directory !== '/' ? '/' : ''}${parts[i]}`
    const key = getDirectoryKey(groupId, directory)
    const isExpanded = expandedGroups[key] ?? true
    if (!directories.has(key)) {
      directories.add(key)
      displayItems.push({
        ...baseItem,
        badgeCount: 0,
        depth: i,
        directory,
        icon: isExpanded ? 'ChevronDown' : 'ChevronRight',
        label: Workspace.pathBaseName(directory),
        posInSet: 1,
        setSize: 1,
        type: isExpanded ? DirentType.DirectoryExpanded : DirentType.Directory,
      })
    }
    if (!isExpanded) {
      return false
    }
  }
  return true
}

interface TreeEntry {
  readonly item: GroupItem
  readonly parts: readonly string[]
}

const splitPath = (file: string): readonly string[] => file.split('/').filter(Boolean)

// Compares two paths segment by segment. At each level, folders sort before files
// (like VS Code), and segments of the same kind are compared by name. Keeping every
// directory's descendants contiguous lets the walk emit each directory row once.
const compareTreePaths = (a: readonly string[], b: readonly string[]): number => {
  const length = Math.min(a.length, b.length)
  for (let i = 0; i < length; i++) {
    const aIsFolder = i < a.length - 1
    const bIsFolder = i < b.length - 1
    if (aIsFolder !== bIsFolder) {
      return aIsFolder ? -1 : 1
    }
    const result = a[i].localeCompare(b[i])
    if (result !== 0) {
      return result
    }
  }
  return a.length - b.length
}

export const getTreeDisplayItems = (
  items: readonly GroupItem[],
  groupId: string,
  expandedGroups: Readonly<Record<string, boolean>>,
  iconDefinitions: readonly string[],
  baseItem: DisplayItem,
): readonly DisplayItem[] => {
  const displayItems: DisplayItem[] = []
  const directories = new Set<string>()
  const entries = items.map((item): TreeEntry => ({ item, parts: splitPath(item.file) }))
  const sortedEntries = entries.toSorted((a, b) => compareTreePaths(a.parts, b.parts))
  for (const { item, parts } of sortedEntries) {
    if (addDirectoryDisplayItems(displayItems, directories, parts, groupId, expandedGroups, baseItem, item.file)) {
      displayItems.push(getFileDisplayItem(item, groupId, parts.length - 1, iconDefinitions))
    }
  }
  return displayItems
}
