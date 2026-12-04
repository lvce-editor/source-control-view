import * as ApplicationExtensionRpc from '../ApplicationExtensionRpc/ApplicationExtensionRpc.ts'
import { getProtocol } from '../GetProtocol/GetProtocol.ts'
import * as SourceControlStrings from '../SourceControlStrings/SourceControlStrings.ts'

export interface EmptyAction {
  readonly command: string
  readonly label: string
}

interface EmptyState {
  readonly actions: readonly EmptyAction[]
  readonly message: string
}

const isSourceControlExtension = (extension: any): boolean => {
  return (
    Boolean(extension?.sourceControl || extension?.sourceControlEmptyAction) ||
    (Array.isArray(extension?.activation) &&
      extension.activation.some((event: unknown) => typeof event === 'string' && (event === 'onSourceControl' || event.startsWith('onSourceControl:'))))
  )
}

const getActions = (extensions: readonly any[], scheme: string): readonly EmptyAction[] => {
  const actions = new Map<string, EmptyAction>()
  for (const { sourceControlEmptyAction: action } of extensions) {
    if (
      action &&
      typeof action.command === 'string' &&
      action.command.trim() &&
      typeof action.label === 'string' &&
      action.label.trim() &&
      Array.isArray(action.schemes) &&
      action.schemes.includes(scheme) &&
      !actions.has(action.command)
    ) {
      actions.set(action.command, { command: action.command, label: action.label })
    }
  }
  return actions.values().toArray()
}

export const getSourceControlEmptyState = async (workspaceUri: string, assetDir: string, platform: number, applicationId: string): Promise<EmptyState> => {
  if (!workspaceUri) {
    return { actions: [], message: SourceControlStrings.noWorkspaceOpen() }
  }
  try {
    const extensions: readonly any[] = await ApplicationExtensionRpc.invoke(applicationId, 'Extensions.getAllExtensions', assetDir, platform)
    const sourceControlExtensions = extensions.filter(isSourceControlExtension)
    if (sourceControlExtensions.length === 0) {
      return { actions: [], message: SourceControlStrings.noSourceControlExtensionsInstalled() }
    }
    const enabledExtensions = sourceControlExtensions.filter((extension) => extension.disabled !== true)
    if (enabledExtensions.length === 0) {
      return { actions: [], message: SourceControlStrings.sourceControlExtensionsDisabled() }
    }
    return {
      actions: getActions(enabledExtensions, getProtocol(workspaceUri)),
      message: SourceControlStrings.noSourceControlProviderForWorkspace(),
    }
  } catch {
    return { actions: [], message: SourceControlStrings.noSourceControlProvider() }
  }
}
