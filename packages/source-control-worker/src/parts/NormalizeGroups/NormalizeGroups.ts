import type { Group, GroupItem } from '../Group/Group.ts'

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> => {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

const normalizeItem = (item: unknown): GroupItem | undefined => {
  if (!isObject(item) || typeof item.file !== 'string' || !item.file) {
    return undefined
  }
  const { file, icon, iconTitle, strikeThrough } = item
  return {
    file,
    ...((typeof icon === 'string' || typeof icon === 'number') && { icon }),
    ...(typeof iconTitle === 'string' && { iconTitle }),
    ...(typeof strikeThrough === 'boolean' && { strikeThrough }),
  }
}

const normalizeGroup = (group: unknown): Group | undefined => {
  if (!isObject(group) || typeof group.id !== 'string' || !Array.isArray(group.items)) {
    return undefined
  }
  const { id, items, label } = group
  const normalizedItems: GroupItem[] = []
  for (const item of items) {
    const normalizedItem = normalizeItem(item)
    if (normalizedItem) {
      normalizedItems.push(normalizedItem)
    }
  }
  return {
    id,
    items: normalizedItems,
    label: typeof label === 'string' ? label : id,
  }
}

// Groups come from extensions over RPC without validation. Keep the valid groups and
// files so that one malformed entry does not hide the whole source control view.
export const normalizeGroups = (providerId: string, groups: unknown): readonly Group[] => {
  if (!Array.isArray(groups)) {
    throw new TypeError(`Source control provider ${providerId} returned invalid groups`)
  }
  const normalizedGroups: Group[] = []
  for (const group of groups) {
    const normalizedGroup = normalizeGroup(group)
    if (normalizedGroup) {
      normalizedGroups.push(normalizedGroup)
    }
  }
  return normalizedGroups
}
