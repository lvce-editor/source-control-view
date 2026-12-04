import * as ActivateByEvent from '../ActivateByEvent/ActivateByEvent.ts'
import * as ApplicationExtensionRpc from '../ApplicationExtensionRpc/ApplicationExtensionRpc.ts'

export const executeProvider = async <Result>({
  applicationId,
  assetDir,
  event,
  method,
  params,
  platform,
}: {
  readonly applicationId: string
  readonly event: string
  readonly method: string
  readonly params: readonly unknown[]
  readonly platform: number
  readonly assetDir: string
}): Promise<Result> => {
  await ActivateByEvent.activateByEvent(event, assetDir, platform, applicationId)
  return ApplicationExtensionRpc.invoke<Result>(applicationId, method, ...params)
}
