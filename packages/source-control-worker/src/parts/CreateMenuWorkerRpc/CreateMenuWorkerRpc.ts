import { type Rpc, LazyTransferMessagePortRpcParent } from '@lvce-editor/rpc'
import { RendererWorker } from '@lvce-editor/rpc-registry'

const send = (port: MessagePort): Promise<void> => {
  return RendererWorker.invokeAndTransfer('SendMessagePortToExtensionHostWorker.sendMessagePortToMenuWorker', port)
}

// Newer @lvce-editor/rpc versions create the lazy rpc synchronously; callers still await it.
export const createMenuWorkerRpc = async (): Promise<Rpc> => {
  return LazyTransferMessagePortRpcParent.create({ commandMap: {}, send })
}
