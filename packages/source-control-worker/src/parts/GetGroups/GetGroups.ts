import type { Group } from '../Group/Group.ts'
import * as Logger from '../Logger/Logger.ts'
import { normalizeGroups } from '../NormalizeGroups/NormalizeGroups.ts'
import * as SourceControl from '../SourceControl/SourceControl.ts'

const requestCounter = { value: 0 }

const getProviderGroups = async (
  providerId: string,
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<readonly Group[]> => {
  const groups: unknown = await SourceControl.getGroups(providerId, root, assetDir, platform, applicationId)
  return normalizeGroups(providerId, groups)
}

export const getGroups = async (
  enabledProviderIds: readonly string[],
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<Readonly<{ allGroups: readonly Group[]; gitRoot: string; groupsRequestId: number }>> => {
  // Identifies when the provider state was requested, so that a slow, older
  // result cannot replace groups from a newer request.
  requestCounter.value++
  const requestId = requestCounter.value
  const allGroups: Group[] = []
  let firstError: unknown
  let failedProviders = 0
  for (const providerId of enabledProviderIds) {
    try {
      allGroups.push(...(await getProviderGroups(providerId, root, assetDir, platform, applicationId)))
    } catch (error) {
      failedProviders++
      firstError ??= error
      Logger.warn(`[source-control-worker] Failed to get groups from source control provider ${providerId}: ${error}`)
    }
  }
  // A failing extension must not hide the changes of other providers. Only report
  // an error when no provider could provide its groups.
  if (failedProviders > 0 && failedProviders === enabledProviderIds.length) {
    throw firstError
  }
  return {
    allGroups,
    gitRoot: '',
    groupsRequestId: requestId,
  }
}
