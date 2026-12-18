import * as I18nString from '../I18NString/I18NString.ts'
import * as UiStrings from '../UiStrings/UiStrings.ts'

export const openChanges = (): string => {
  return I18nString.i18nString(UiStrings.OpenChanges)
}

export const openFile = (): string => {
  return I18nString.i18nString(UiStrings.OpenFile)
}
export const openFileHead = (): string => {
  return I18nString.i18nString(UiStrings.OpenFileHead)
}

export const headVersionNotAvailable = (file: string): string => {
  return I18nString.i18nString(UiStrings.HeadVersionNotAvailable, {
    PH1: file,
  })
}

export const discardChanges = (): string => {
  return I18nString.i18nString(UiStrings.DiscardChanges)
}

export const stageChanges = (): string => {
  return I18nString.i18nString(UiStrings.StageChanges)
}

export const addToGitignore = (): string => {
  return I18nString.i18nString(UiStrings.AddToGitignore)
}

export const revealInExplorerView = (): string => {
  return I18nString.i18nString(UiStrings.RevealInExplorerView)
}

export const openContainingFolder = (): string => {
  return I18nString.i18nString(UiStrings.OpenContainingFolder)
}

export const discardAll = (): string => {
  return I18nString.i18nString(UiStrings.DiscardAll)
}

export const stageAll = (): string => {
  return I18nString.i18nString(UiStrings.StageAll)
}

export const discard = (): string => {
  return I18nString.i18nString(UiStrings.Discard)
}

export const stage = (): string => {
  return I18nString.i18nString(UiStrings.Stage)
}

export const unstageAll = (): string => {
  return I18nString.i18nString(UiStrings.UnstageAll)
}

export const unstage = (): string => {
  return I18nString.i18nString(UiStrings.Unstage)
}

export const viewAsTree = (): string => {
  return I18nString.i18nString(UiStrings.ViewAsTree)
}

export const viewAsList = (): string => {
  return I18nString.i18nString(UiStrings.ViewAsList)
}

export const createPullRequest = (): string => {
  return I18nString.i18nString(UiStrings.CreatePullRequest)
}

export const commitAndPush = (): string => {
  return I18nString.i18nString(UiStrings.CommitAndPush)
}

export const generateCommitMessage = (): string => {
  return I18nString.i18nString(UiStrings.GenerateCommitMessage)
}

export const refresh = (): string => {
  return I18nString.i18nString(UiStrings.Refresh)
}

export const messageEnterToCommit = (branch: string): string => {
  if (!branch) {
    return I18nString.i18nString(UiStrings.MessageEnterToCommit)
  }
  return I18nString.i18nString(UiStrings.MessageEnterToCommitOnBranch, {
    PH1: branch,
  })
}

export const sourceControlInput = (): string => {
  return I18nString.i18nString(UiStrings.SourceControlInput)
}

export const noSourceControlProvider = (): string => {
  return I18nString.i18nString(UiStrings.NoSourceControlProvider)
}

export const noSourceControlExtensionsInstalled = (): string => {
  return I18nString.i18nString(UiStrings.NoSourceControlExtensionsInstalled)
}

export const sourceControlExtensionsDisabled = (): string => {
  return I18nString.i18nString(UiStrings.SourceControlExtensionsDisabled)
}

export const noSourceControlProviderForWorkspace = (): string => {
  return I18nString.i18nString(UiStrings.NoSourceControlProviderForWorkspace)
}

export const noWorkspaceOpen = (): string => {
  return I18nString.i18nString(UiStrings.NoWorkspaceOpen)
}

export const youHaveNotYetOpenedAFolder = (): string => {
  return I18nString.i18nString(UiStrings.YouHaveNotYetOpenedAFolder)
}

export const openFolder = (): string => {
  return I18nString.i18nString(UiStrings.OpenFolder)
}

export const moreActions = (): string => {
  return I18nString.i18nString(UiStrings.MoreActions)
}
