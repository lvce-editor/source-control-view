import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

// State derived from the provider groups of one request.
const groupKeys = [
  'allGroups',
  'badgeCount',
  'deltaY',
  'fileIconCache',
  'finalDeltaY',
  'gitRoot',
  'groupsRequestId',
  'indents',
  'items',
  'maxLineY',
  'minLineY',
  'scrollBarHeight',
  'visibleItems',
] as const

const isOlderGroups = (current: SourceControlState, changes: Partial<SourceControlState>): boolean => {
  return typeof changes.groupsRequestId === 'number' && changes.groupsRequestId < current.groupsRequestId
}

// A slow provider request can finish after a newer one. Keep the newer groups and
// apply only the remaining changes of the older command.
export const keepNewerGroups = (current: SourceControlState, changes: Partial<SourceControlState>): Partial<SourceControlState> => {
  if (!isOlderGroups(current, changes)) {
    return changes
  }
  const result: Record<string, unknown> = { ...changes }
  for (const key of groupKeys) {
    delete result[key]
  }
  return result
}

export const withNewerGroups = (current: SourceControlState, loaded: SourceControlState): SourceControlState => {
  if (!isOlderGroups(current, loaded)) {
    return loaded
  }
  const result: Record<string, unknown> = { ...loaded }
  for (const key of groupKeys) {
    result[key] = current[key]
  }
  return result as unknown as SourceControlState
}
