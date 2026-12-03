import type { Group } from '../Group/Group.ts'
import * as SourceControl from '../SourceControl/SourceControl.ts'

export const getGroups = async (
  enabledProviderIds: readonly string[],
  root: string,
  assetDir: string,
  platform: number,
  applicationId: string,
): Promise<Readonly<{ allGroups: readonly Group[]; gitRoot: string }>> => {
  const allGroups: Group[] = []
  for (const providerId of enabledProviderIds) {
    const groups = await SourceControl.getGroups(providerId, root, assetDir, platform, applicationId)
    allGroups.push(...groups)
  }
  return {
    allGroups,
    gitRoot: '',
  }
}
