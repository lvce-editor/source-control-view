import { PlatformType } from '@lvce-editor/constants'
import type { Group } from '../Group/Group.ts'
import * as Assert from '../Assert/Assert.ts'
import * as ExecuteProvider from '../ExecuteProvider/ExecuteProvider.ts'
import * as ExtensionHostSourceControl from '../ExtensionHostSourceControl/ExtensionHostSourceControl.ts'
import * as ExtensionMeta from '../ExtensionMeta/ExtensionMeta.ts'
import * as GetProtocol from '../GetProtocol/GetProtocol.ts'
import { withProviderMetadataTimeout } from '../WithTimeout/WithTimeout.ts'

export const acceptInput = (providerId: string, text: string, assetDir: string, platform: number, applicationId: string): Promise<boolean | void> => {
  Assert.string(providerId)
  Assert.string(text)
  return ExtensionHostSourceControl.acceptInput(providerId, text, assetDir, platform, applicationId)
}

export const generateCommitMessage = (providerId: string, assetDir: string, platform: number, applicationId: string): Promise<string> => {
  Assert.string(providerId)
  return ExtensionHostSourceControl.generateCommitMessage(providerId, assetDir, platform, applicationId)
}

export const getShowGenerateCommitMessageButton = async (
  providerId: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<boolean> => {
  Assert.string(providerId)
  try {
    const features = await withProviderMetadataTimeout(ExtensionHostSourceControl.getFeatures(providerId, assetDir, platform, applicationId))
    if (!features || typeof features !== 'object') {
      return true
    }
    if ('showGenerateCommitMessageButton' in features && typeof features.showGenerateCommitMessageButton === 'boolean') {
      return features.showGenerateCommitMessageButton
    }
    return true
  } catch {
    return true
  }
}

export const getChangedFiles = (providerId: string, assetDir: string, platform: number, applicationId: string): Promise<readonly unknown[]> => {
  return ExtensionHostSourceControl.getChangedFiles(providerId, assetDir, platform, applicationId)
}

const toBadgeCount = (value: unknown): number => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0
  }
  return Math.floor(value)
}

const getProviderBadgeCount = async (providerId: string, assetDir: string, platform: number, applicationId: string): Promise<number> => {
  try {
    const badgeCount = await withProviderMetadataTimeout(
      ExecuteProvider.executeProvider<unknown>({
        applicationId,
        assetDir,
        event: 'none',
        method: 'ExtensionHostSourceControl.getBadgeCount',
        params: [providerId],
        platform,
      }),
    )
    return toBadgeCount(badgeCount)
  } catch {
    try {
      const changedFiles: unknown = await withProviderMetadataTimeout(
        ExtensionHostSourceControl.getChangedFiles(providerId, assetDir, platform, applicationId),
      )
      return Array.isArray(changedFiles) ? changedFiles.length : 0
    } catch {
      return 0
    }
  }
}

export const getBadgeCount = async (providerIds: readonly string[], assetDir: string, platform: number, applicationId: string): Promise<number> => {
  let badgeCount = 0
  for (const providerId of providerIds) {
    badgeCount += await getProviderBadgeCount(providerId, assetDir, platform, applicationId)
  }
  return badgeCount
}

export const getWorkspaceBadgeCount = async (root: string, assetDir: string, platform: number, applicationId: string): Promise<number> => {
  const scheme = GetProtocol.getProtocol(root)
  const providerIds = await getEnabledProviderIds(scheme, root, assetDir, platform, applicationId)
  return getBadgeCount(providerIds, assetDir, platform, applicationId)
}

export const getFileDecorations = (
  providerId: string,
  uris: readonly string[],
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<readonly unknown[]> => {
  return ExtensionHostSourceControl.getFileDecorations(providerId, uris, assetDir, platform, applicationId)
}

export const getFileBefore = (providerId: string, file: string, assetDir: string, platform: number, applicationId: string): Promise<string> => {
  return ExtensionHostSourceControl.getFileBefore(providerId, file, assetDir, platform, applicationId)
}

export const getEnabledProviderIds = (
  scheme: string,
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<readonly string[]> => {
  Assert.string(scheme)
  Assert.string(root)
  return ExtensionHostSourceControl.getEnabledProviderIds(scheme, root, assetDir, platform, applicationId)
}

export const getGroups = (providerId: string, root: string, assetDir: string, platform: number, applicationId: string): Promise<readonly Group[]> => {
  return ExtensionHostSourceControl.getGroups(providerId, root, assetDir, platform, applicationId)
}

export const getCurrentBranch = async (
  providerIds: readonly string[],
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<string> => {
  for (const providerId of providerIds) {
    try {
      const branch = await withProviderMetadataTimeout(
        ExtensionHostSourceControl.getCurrentBranch(providerId, root, assetDir, platform, applicationId),
      )
      if (typeof branch === 'string' && branch.trim()) {
        return branch.trim()
      }
    } catch {
      // Providers without branch metadata do not affect the source control view.
    }
  }
  return ''
}

export const getDefaultCommitMessage = async (
  providerIds: readonly string[],
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<string> => {
  for (const providerId of providerIds) {
    try {
      const message = await withProviderMetadataTimeout(
        ExtensionHostSourceControl.getDefaultCommitMessage(providerId, root, assetDir, platform, applicationId),
      )
      if (typeof message === 'string' && message.trim()) {
        return message.trim()
      }
    } catch {
      // Providers without default commit message metadata do not affect the source control view.
    }
  }
  return ''
}

// file URIs such as `file:////usr/...` keep extra slashes after the protocol is removed.
const RE_LEADING_SLASHES = /^\/+/

const normalizeLeadingSlashes = (path: string): string => path.replace(RE_LEADING_SLASHES, '/')

// Packaged installs serve builtin extensions from `<app>/extensions`, which the server maps to `/extensions/...`.
const PACKAGED_BUILTIN_GIT_ROOT_SUFFIX = '/resources/app/extensions/builtin.git/'

const getIcon = (icon: string, base: string, dir: string, p: number): string => {
  const uri = new URL(icon, base).href
  if (p === PlatformType.Electron || p === PlatformType.Remote) {
    const protocol = GetProtocol.getProtocol(uri)
    const x = normalizeLeadingSlashes(GetProtocol.getPath(protocol, uri))
    const root = normalizeLeadingSlashes(GetProtocol.getPath(GetProtocol.getProtocol(base), base))
    if (dir && root.endsWith(`/static${dir}/extensions/builtin.git/`) && x.startsWith(root)) {
      return `${dir}/extensions/builtin.git${x.slice(root.length - 1)}`
    }
    if (root.endsWith(PACKAGED_BUILTIN_GIT_ROOT_SUFFIX) && x.startsWith(root)) {
      return `/extensions/builtin.git${x.slice(root.length - 1)}`
    }
    return `/remote/${x.replace(RE_LEADING_SLASHES, '')}`
  }
  return uri
}

const getExtensionUri = (uri: unknown, extensionPath: unknown, platform: number): string => {
  if (typeof uri === 'string') return uri
  if (typeof extensionPath !== 'string' || platform !== PlatformType.Web) return ''
  const { origin } = globalThis.location
  if (!URL.canParse(extensionPath, origin)) return ''
  return new URL(extensionPath, origin).href
}

export const getIconDefinitions = async (
  providerIds: readonly string[],
  dir: string,
  platform: number,
  applicationId: string,
): Promise<readonly string[]> => {
  try {
    if (providerIds.length === 0) {
      return []
    }
    const extensions = await ExtensionMeta.getExtensions(dir, platform, applicationId)
    const extension = extensions.find((extension) => {
      const idParts = typeof extension?.id === 'string' ? extension.id.split('.') : []
      return idParts[1] === providerIds[0]
    })
    if (!Array.isArray(extension?.['source-control-icons'])) {
      return []
    }
    const uri = getExtensionUri(extension.uri, extension.path, platform)
    if (!uri) return []
    const icons = extension['source-control-icons'].filter((icon: unknown): icon is string => typeof icon === 'string')
    const base = uri.endsWith('/') ? uri : `${uri}/`
    return icons.map((icon) => getIcon(icon, base, dir, platform))
  } catch {
    return []
  }
}

export const getProgress = async (providerIds: readonly string[], assetDir: string, platform: number, applicationId: string): Promise<boolean> => {
  for (const id of providerIds) {
    try {
      if (
        await withProviderMetadataTimeout(
          ExecuteProvider.executeProvider<boolean>({
            applicationId,
            assetDir,
            event: 'none',
            method: 'ExtensionHostSourceControl.getProgress',
            params: [id],
            platform,
          }),
        )
      ) {
        return true
      }
    } catch {
      // Providers and runtimes without progress support are idle.
    }
  }
  return false
}
