import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'

export const invoke = async <Result>(applicationId: string, method: string, ...args: readonly unknown[]): Promise<Result> => {
  return ExtensionManagementWorker.invoke('Extensions.invokeForApplication', applicationId, method, ...args)
}
