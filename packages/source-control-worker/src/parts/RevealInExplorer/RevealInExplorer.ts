import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'

interface TimerGlobal {
  readonly setTimeout: (callback: () => void, delay: number) => number
}

const timerGlobal = globalThis as unknown as TimerGlobal

const revealInExplorerActual = async (uri: string, uid: number, applicationId: string | undefined): Promise<void> => {
  if (applicationId === undefined) {
    // RevealInExplorer.reveal looks for a legacy explorer sidebar state, which newer
    // runtimes no longer create, so show the explorer and reveal the item directly.
    await RendererWorker.invoke('SideBar.show', 'Explorer')
    await RendererWorker.invoke('Explorer.reveal', uri)
    return
  }
  await RendererWorker.invoke('Application.executeForView', uid, 'SideBar.show', 'Explorer')
  await RendererWorker.invoke('Application.executeForView', uid, 'Explorer.reveal', uri)
}

export const revealInExplorer = (state: SourceControlState, uri: string): SourceControlState => {
  const { applicationId, id } = state
  timerGlobal.setTimeout(() => {
    void revealInExplorerActual(uri, id, applicationId).catch(() => {})
  }, 0)
  return state
}
