import { type Rpc, LazyTransferMessagePortRpcParent } from '@lvce-editor/rpc'
import { VError } from '@lvce-editor/verror'
import { sendMessagePortToTextMeasurementWorker } from '../SendMessagePortToTextMeasurementWorker/SendMessagePortToTextMeasurementWorker.ts'

export const createTextMeasurementWorkerRpc = async (): Promise<Rpc> => {
  const rpc = await LazyTransferMessagePortRpcParent.create({
    commandMap: {},
    send: sendMessagePortToTextMeasurementWorker,
  })
  return rpc
}
