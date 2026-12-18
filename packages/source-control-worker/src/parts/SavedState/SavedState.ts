import type { ViewMode } from '../ViewMode/ViewMode.ts'

export interface SavedState {
  readonly defaultInputValue?: string
  readonly deltaY: number
  readonly expandedGroups: Record<string, boolean>
  readonly history: readonly string[]
  readonly inputValue: string
  readonly maxLineY: number
  readonly minLineY: number
  readonly root: string
  readonly viewMode?: ViewMode
}
