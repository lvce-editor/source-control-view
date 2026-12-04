import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

export const isEqual = (oldState: SourceControlState, newState: SourceControlState): boolean => {
  return (
    oldState.allGroups === newState.allGroups &&
    oldState.deltaY === newState.deltaY &&
    oldState.items === newState.items &&
    oldState.emptyActions === newState.emptyActions &&
    oldState.focusedIndex === newState.focusedIndex &&
    oldState.inputActions === newState.inputActions &&
    oldState.inputMessage === newState.inputMessage &&
    oldState.inputPlaceholder === newState.inputPlaceholder &&
    oldState.loading === newState.loading &&
    oldState.inProgress === newState.inProgress &&
    oldState.maxLineY === newState.maxLineY &&
    oldState.minLineY === newState.minLineY &&
    oldState.providerUnavailableMessage === newState.providerUnavailableMessage &&
    oldState.scrollBarActive === newState.scrollBarActive &&
    oldState.scrollBarHeight === newState.scrollBarHeight &&
    oldState.sourceControlButtons === newState.sourceControlButtons &&
    oldState.visibleItems === newState.visibleItems
  )
}
