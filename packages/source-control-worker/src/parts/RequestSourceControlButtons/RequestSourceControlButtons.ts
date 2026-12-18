import type { ActionButton } from '../ActionButton/ActionButton.ts'
import * as ExtensionMeta from '../ExtensionMeta/ExtensionMeta.ts'

// Manifest contributions are not validated by extension management. Invalid entries
// would otherwise break rendering of the whole source control view.
const isActionButton = (button: unknown): button is ActionButton => {
  if (!button || typeof button !== 'object') {
    return false
  }
  const { command, icon, label } = button as Readonly<Record<string, unknown>>
  return (
    typeof command === 'string' && Boolean(command) && typeof label === 'string' && Boolean(label) && (icon === undefined || typeof icon === 'string')
  )
}

export const requestSourceControlButtons = async (assetDir = '', platform = 0, applicationId: string): Promise<readonly ActionButton[]> => {
  const extensions = await ExtensionMeta.getExtensions(assetDir, platform, applicationId)
  const buttons: ActionButton[] = []
  for (const extension of extensions) {
    const contributed: unknown = extension?.['source-control-buttons']
    if (!Array.isArray(contributed)) {
      continue
    }
    buttons.push(...contributed.filter(isActionButton))
  }
  return buttons
}
