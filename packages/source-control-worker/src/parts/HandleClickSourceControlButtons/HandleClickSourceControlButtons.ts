import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as ExtensionHostCommand from '../ExtensionHostCommand/ExtensionHostCommand.ts'
import * as Logger from '../Logger/Logger.ts'
import { refresh } from '../Refresh/Refresh.ts'

export const handleClickSourceControlButtons = async (state: SourceControlState, index: number, name: string): Promise<SourceControlState> => {
  const { applicationId, assetDir, platform, visibleItems } = state
  if (index < 0 || index >= visibleItems.length) {
    return state
  }
  const item = visibleItems[index]
  const { buttons } = item
  const button = buttons.find((button) => button.label === name)
  if (!button) {
    Logger.warn(`[source-control-worker] Button not found ${name}`)
    return state
  }
  const { file } = item
  await ExtensionHostCommand.executeCommandForApplication(applicationId, button.command, assetDir, platform, file)
  const newState = await refresh(state)
  return newState
}
