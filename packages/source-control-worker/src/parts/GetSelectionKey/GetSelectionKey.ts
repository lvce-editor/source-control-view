import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'

export const getSelectionKey = (item: Pick<DisplayItem, 'file' | 'groupId'>): string => `${item.groupId}\0${item.file}`
