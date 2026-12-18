import type { ActionButton } from '../ActionButton/ActionButton.ts'
import type { ActionsCache } from '../ActionsCache/ActionsCache.ts'
import type { DisplayItem } from '../DisplayItem/DisplayItem.ts'
import type { FileIconCache } from '../FileIconCache/FileIconCache.ts'
import type { EmptyAction } from '../GetSourceControlEmptyState/GetSourceControlEmptyState.ts'
import type { Group } from '../Group/Group.ts'
import type { ViewMode } from '../ViewMode/ViewMode.ts'
import type { VisibleItem } from '../VisibleItem/VisibleItem.ts'

export interface SourceControlState {
  readonly actionsCache: ActionsCache
  readonly allGroups: readonly Group[]
  readonly anchorItem?: string
  readonly applicationId: string
  readonly assetDir: string
  readonly badgeCount: number
  readonly buttonBlockHeight: number
  readonly componentStateRevision: number
  readonly decorationIcons: readonly string[]
  readonly defaultInputValue?: string
  readonly deltaY: number
  readonly emptyActions: readonly EmptyAction[]
  readonly enabledProviderIds: readonly string[]
  readonly expandedGroups: Readonly<Record<string, boolean>>
  readonly fileIconCache: FileIconCache
  readonly finalDeltaY: number
  readonly focus: number
  readonly focusedIndex: number
  readonly gitRoot: string
  readonly handleOffset: number
  readonly headerHeight: number
  readonly height: number
  readonly history: readonly string[]
  readonly historyDraft: string
  readonly historyIndex: number
  readonly iconDefinitions: readonly string[]
  readonly id: number
  readonly indents: readonly number[]
  readonly index: readonly unknown[]
  readonly initial: boolean
  readonly inlineDiffEditorBreakpoint: number
  readonly inProgress: boolean
  readonly inputActions: readonly ActionButton[]
  readonly inputBoxHeight: number
  readonly inputBoxMaxHeight: number
  readonly inputFontFamily: string
  readonly inputFontSize: number
  readonly inputFontWeight: number
  readonly inputLetterSpacing: number
  readonly inputLineHeight: number
  readonly inputMessage: string
  readonly inputPadding: number
  readonly inputPaddingBlock: number
  readonly inputPlaceholder: string
  readonly inputSource: number
  readonly inputValue: string
  readonly isVisible: boolean
  readonly itemHeight: number
  readonly items: readonly DisplayItem[]
  readonly loading: boolean
  readonly maxInputLines: number
  readonly maxLineY: number
  readonly merge: readonly unknown[]
  readonly minimumSliderSize: number
  readonly minLineY: number
  readonly platform: number
  readonly progressRequestId: number
  readonly providerId: string
  readonly providerUnavailableMessage: string
  readonly root: string
  readonly scrollBarActive: boolean
  readonly scrollBarHeight: number
  readonly selectedItems?: readonly string[]
  readonly showGenerateCommitMessageButton: boolean
  readonly sourceControlButtons: readonly ActionButton[]
  readonly splitButtonEnabled: boolean
  readonly untracked: readonly unknown[]
  readonly viewMode: ViewMode
  readonly visibleItems: readonly VisibleItem[]
  readonly width: number
  readonly workingTree: readonly unknown[]
  readonly workspaceUri: string
  readonly x: number
  readonly y: number
}
