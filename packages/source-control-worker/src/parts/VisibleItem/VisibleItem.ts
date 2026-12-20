import type { ActionButton } from '../ActionButton/ActionButton.ts'
import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'

export interface VisibleItem extends DisplayItem {
  readonly buttons: readonly ActionButton[]
  readonly fileIcon: string
  readonly focused?: boolean
  readonly indent: number
  // Absolute index in state.items, rendered as data-index for click hit testing.
  readonly index: number
  readonly selected?: boolean
}
