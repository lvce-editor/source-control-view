import { getExtensions, type ExtensionMetadata, type MaybeExtensionMetadata } from '../ExtensionMeta/ExtensionMeta.ts'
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

const hasSourceControlActivation = (extension: MaybeExtensionMetadata): boolean =>
  Array.isArray(extension?.activation) &&
  extension.activation.some((event: unknown) => typeof event === 'string' && (event === 'onSourceControl' || event.startsWith('onSourceControl:')))

const isSourceControlExtension = (extension: MaybeExtensionMetadata): extension is ExtensionMetadata =>
  Boolean(extension?.sourceControl || extension?.sourceControlEmptyAction) || hasSourceControlActivation(extension)

const getActions = (extensions: readonly ExtensionMetadata[], scheme: string): readonly EmptyAction[] => {
  const actions = new Map<string, EmptyAction>()
  for (const { sourceControlEmptyAction: action } of extensions) {
    if (!action || typeof action !== 'object') {
      continue
    }
    const { command, label, schemes } = action as { readonly command?: unknown; readonly label?: unknown; readonly schemes?: unknown }
    if (
      typeof command === 'string' &&
      typeof label === 'string' &&
      command.trim() &&
      label.trim() &&
      Array.isArray(schemes) &&
      schemes.includes(scheme) &&
      !actions.has(command)
    ) {
      actions.set(command, { command, label })
    }
  }
  return actions.values().toArray()
}

export const getSourceControlEmptyState = async (
  workspaceUri: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<EmptyState> => {
  if (!workspaceUri) {
    return { actions: [], message: SourceControlStrings.noWorkspaceOpen() }
  }
  try {
    const extensions = await getExtensions(assetDir, platform, applicationId)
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
