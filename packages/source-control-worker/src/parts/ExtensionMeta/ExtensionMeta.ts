export interface ExtensionMetadata {
  readonly activation?: unknown
  readonly disabled?: unknown
  readonly id?: unknown
  readonly path?: unknown
  readonly [key: string]: unknown
  readonly sourceControl?: unknown
  readonly uri?: unknown
}

// Extension metadata comes over RPC without validation, so list entries may be missing.
export type MaybeExtensionMetadata = ExtensionMetadata | null | undefined

import * as ApplicationExtensionRpc from '../ApplicationExtensionRpc/ApplicationExtensionRpc.ts'

// Extension management owns compatibility, including Node tools enabled by a
// remote workspace transport. Keep the metadata it selected for this application.
export const getExtensions = async (assetDir: string, platform: number, applicationId: string): Promise<readonly MaybeExtensionMetadata[]> => {
  return ApplicationExtensionRpc.invoke(applicationId, 'Extensions.getAllExtensions', assetDir, platform)
}
