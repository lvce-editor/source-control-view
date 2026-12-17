import { InputSource } from '@lvce-editor/constants'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import { getDisplayItems } from '../GetDisplayItems/GetDisplayItems.ts'
import * as GetFinalDeltaY from '../GetFinalDeltaY/GetFinalDeltaY.ts'
import { getGroups } from '../GetGroups/GetGroups.ts'
import { getHeaderHeight } from '../GetHeaderHeight/GetHeaderHeight.ts'
import { getIndents } from '../GetIndents/GetIndents.ts'
import { getInputHeight } from '../GetInputHeight/GetInputHeight.ts'
import { getInputWidth } from '../GetInputWidth/GetInputWidth.ts'
import { getListHeight } from '../GetListHeight/GetListHeight.ts'
import * as GetNumberOfVisibleItems from '../GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'
import * as GetProtocol from '../GetProtocol/GetProtocol.ts'
import { getSourceControlEmptyState } from '../GetSourceControlEmptyState/GetSourceControlEmptyState.ts'
import * as GetVisibleSourceControlItemsWithIcons from '../GetVisibleSourceControlItemsWithIcons/GetVisibleSourceControlItemsWithIcons.ts'
import * as Preferences from '../Preferences/Preferences.ts'
import { requestInputActions } from '../RequestInputActions/RequestInputActions.ts'
import { requestSourceActions } from '../RequestSourceActions/RequestSourceActions.ts'
import { requestSourceControlButtons } from '../RequestSourceControlButtons/RequestSourceControlButtons.ts'
import { restoreExpandedGroups } from '../RestoreExpandedGroups/RestoreExpandedGroups.ts'
import { restoreState } from '../RestoreState/RestoreState.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'
import * as SourceControl from '../SourceControl/SourceControl.ts'
import * as SourceControlStrings from '../SourceControlStrings/SourceControlStrings.ts'

const loadContentActual = async (state: SourceControlState, savedState: unknown): Promise<SourceControlState> => {
  const {
    applicationId,
    buttonBlockHeight,
    fileIconCache,
    focusedIndex,
    height,
    history: currentHistory,
    indents,
    inputFontFamily,
    inputFontSize,
    inputFontWeight,
    inputLetterSpacing,
    inputLineHeight,
    inputPadding,
    inputPaddingBlock,
    inputSource,
    itemHeight,
    minimumSliderSize,
    selectedItem,
    viewMode,
    width,
    workspaceUri = '',
  } = state
  const root = workspaceUri
  const scheme = GetProtocol.getProtocol(root)
  const { defaultInputValue: restoredDefaultInputValue, history, inputValue: restoredInputValue } = restoreState(savedState, currentHistory)
  const hasSavedInputValue = Boolean(
    savedState && typeof savedState === 'object' && 'inputValue' in savedState && typeof savedState.inputValue === 'string',
  )
  const hasSavedDefaultInputValue = Boolean(
    savedState && typeof savedState === 'object' && 'defaultInputValue' in savedState && typeof savedState.defaultInputValue === 'string',
  )
  let inputValue = restoredInputValue
  const { assetDir, platform } = state
  const enabledProviderIds = root ? await SourceControl.getEnabledProviderIds(scheme, root, assetDir, platform, applicationId) : []
  const currentDefaultInputValue = await SourceControl.getDefaultCommitMessage(enabledProviderIds, root, assetDir, platform, applicationId)
  const canRestoreDefaultInputValue = !hasSavedInputValue || (hasSavedDefaultInputValue && restoredInputValue === restoredDefaultInputValue)
  if (canRestoreDefaultInputValue && inputSource !== InputSource.User) {
    inputValue = currentDefaultInputValue
  }
  const { actions: emptyActions, message: providerUnavailableMessage } =
    enabledProviderIds.length === 0 ? await getSourceControlEmptyState(root, assetDir, platform, applicationId) : { actions: [], message: '' }
  const showGenerateCommitMessageButton =
    enabledProviderIds.length === 0
      ? false
      : await SourceControl.getShowGenerateCommitMessageButton(enabledProviderIds[0], assetDir, platform, applicationId)

  const iconDefinitions = await SourceControl.getIconDefinitions(enabledProviderIds, assetDir, platform, applicationId)
  const { allGroups, gitRoot } = await getGroups(enabledProviderIds, root, assetDir, platform, applicationId)

  const expandedGroups = restoreExpandedGroups(allGroups)
  const displayItems = await getDisplayItems(allGroups, expandedGroups, iconDefinitions, viewMode)

  const actionsCache = enabledProviderIds.length === 0 ? Object.create(null) : await requestSourceActions(assetDir, platform, applicationId)
  const inputActions = enabledProviderIds.length === 0 ? [] : await requestInputActions(assetDir, platform, applicationId)
  const sourceControlButtons = enabledProviderIds.length === 0 ? [] : await requestSourceControlButtons(assetDir, platform, applicationId)

  // TODO make preferences async and more functional
  const splitButtonEnabled = await Preferences.get<boolean>('sourceControl.splitButtonEnabled')
  const badgeCount = await SourceControl.getBadgeCount(enabledProviderIds, assetDir, platform, applicationId)
  const currentBranch = await SourceControl.getCurrentBranch(enabledProviderIds, root, assetDir, platform, applicationId)
  const inputPlaceholder = SourceControlStrings.messageEnterToCommit(currentBranch)
  const inputBoxHeight = await getInputHeight(
    inputValue,
    getInputWidth(width, inputActions),
    inputFontFamily,
    inputFontWeight,
    inputFontSize,
    inputLetterSpacing,
    inputLineHeight,
    inputPadding,
  )
  const headerHeight = getHeaderHeight(inputBoxHeight, sourceControlButtons, inputPaddingBlock, buttonBlockHeight)
  const total = displayItems.length
  const contentHeight = total * itemHeight
  const availableListHeight = Math.max(height - headerHeight, 0)
  const listHeight = getListHeight(total, itemHeight, availableListHeight)
  const scrollBarHeight = ScrollBarFunctions.getScrollBarSize(availableListHeight, contentHeight, minimumSliderSize)
  const numberOfVisible = GetNumberOfVisibleItems.getNumberOfVisibleItems(listHeight, itemHeight)
  const minLineY = 0
  const maxLineY = Math.min(numberOfVisible, total)
  const { fileIconCache: newFileIconCache, visibleItems } = await GetVisibleSourceControlItemsWithIcons.getVisibleSourceControlItemsWithIcons(
    displayItems,
    minLineY,
    maxLineY,
    actionsCache,
    fileIconCache,
    selectedItem,
    focusedIndex,
  )
  const finalDeltaY = GetFinalDeltaY.getFinalDeltaY(listHeight, itemHeight, total)
  const inProgress = await SourceControl.getProgress(enabledProviderIds, assetDir, platform, applicationId)
  return {
    ...state,
    actionsCache,
    allGroups,
    badgeCount,
    decorationIcons: iconDefinitions,
    defaultInputValue: canRestoreDefaultInputValue ? currentDefaultInputValue : restoredDefaultInputValue,
    emptyActions,
    enabledProviderIds,
    fileIconCache: newFileIconCache,
    finalDeltaY,
    gitRoot,
    headerHeight,
    history,
    iconDefinitions,
    indents: getIndents(indents, visibleItems),
    inProgress,
    inputActions,
    inputBoxHeight,
    inputPlaceholder,
    inputValue,
    items: displayItems,
    loading: false,
    maxLineY,
    providerUnavailableMessage,
    root,
    scrollBarHeight,
    selectedItem,
    showGenerateCommitMessageButton,
    sourceControlButtons,
    splitButtonEnabled,
    visibleItems,
  }
}

export const loadContent = (state: SourceControlState, savedState: unknown): Promise<SourceControlState> => {
  // eslint-disable-next-line unicorn/prefer-await
  return loadContentActual(state, savedState).catch((error: Readonly<{ message: string }>) => ({
    ...state,
    emptyActions: [],
    loading: false,
    providerUnavailableMessage: error.message,
  }))
}
