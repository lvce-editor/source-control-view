import * as Assert from '@lvce-editor/assert'
import type { Group } from '../Group/Group.ts'
import * as ExecuteProvider from '../ExecuteProvider/ExecuteProvider.ts'
import * as ExtensionHostCommandType from '../ExtensionHostCommandType/ExtensionHostCommandType.ts'

export const acceptInput = async (
  providerId: string,
  text: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<boolean | void> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlAcceptInput,
    params: [providerId, text],
    platform,
    // noProviderFoundMessage: 'No source control provider found',
  })
}

export const generateCommitMessage = async (providerId: string, assetDir: string, platform: number, applicationId: string): Promise<string> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGenerateCommitMessage,
    params: [providerId],
    platform,
  })
}

export const getFeatures = async (providerId: string, assetDir: string, platform: number, applicationId: string): Promise<unknown> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetFeatures,
    params: [providerId],
    platform,
  })
}

export const getChangedFiles = (providerId: string, assetDir: string, platform: number, applicationId: string): Promise<readonly unknown[]> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetChangedFiles,
    params: [providerId],
    platform,
    // noProviderFoundMessage: 'No source control provider found',
  })
}

export const getCurrentBranch = (
  providerId: string,
  path: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<string | undefined> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetCurrentBranch,
    params: [providerId, path],
    platform,
  })
}

export const getDefaultCommitMessage = (
  providerId: string,
  path: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<string | undefined> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetDefaultCommitMessage,
    params: [providerId, path],
    platform,
  })
}

export const getFileDecorations = (
  providerId: string,
  uris: readonly string[],
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<readonly unknown[]> => {
  Assert.string(assetDir)
  Assert.number(platform)
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetFileDecorations,
    params: [providerId, uris],
    platform,
  })
}

export const getFileBefore = (providerId: string, path: string, assetDir: string, platform: number, applicationId: string): Promise<string> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetFileBefore,
    params: [providerId, path],
    platform,
    // noProviderFoundMessage: 'No source control provider found',
  })
}

export const getGroups = (providerId: string, path: string, assetDir: string, platform: number, applicationId: string): Promise<readonly Group[]> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: 'none',
    method: ExtensionHostCommandType.SourceControlGetGroups,
    params: [providerId, path],
    platform,
    // noProviderFoundMessage: 'No source control provider found',
  })
}

export const getEnabledProviderIds = (
  scheme: string,
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<readonly string[]> => {
  return ExecuteProvider.executeProvider({
    applicationId,
    assetDir,
    event: `onSourceControl:${scheme}`,
    method: ExtensionHostCommandType.SourceControlGetEnabledProviderIds,
    params: [scheme, root],
    platform,
    // noProviderFoundMessage: 'No source control provider found',
  })
}
