export interface GroupItem {
  readonly file: string
  readonly icon?: string | number
  readonly iconTitle?: string
  readonly strikeThrough?: boolean
}

export interface Group {
  readonly id: string
  readonly items: readonly GroupItem[]
  readonly label: string
}
