export interface DisplayItem {
  readonly badgeCount: number
  readonly decorationIcon: string | undefined
  readonly decorationIconTitle: string | undefined
  readonly decorationStrikeThrough: boolean | undefined
  readonly depth?: number
  readonly detail: string
  readonly directory?: string
  readonly file: string
  readonly groupId: string
  readonly icon: string
  readonly label: string
  readonly posInSet: number
  readonly setSize: number
  readonly type: number
}
