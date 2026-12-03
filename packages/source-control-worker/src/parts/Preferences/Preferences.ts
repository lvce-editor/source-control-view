import { RendererWorker } from '@lvce-editor/rpc-registry'

export const get = <Value>(key: string): Promise<Value> => {
  return RendererWorker.getPreference(key)
}
