import * as PendingLoads from '../PendingLoads/PendingLoads.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

export const dispose = (uid: number): void => {
  SourceControlStates.dispose(uid)
  PendingLoads.notifyWaiters(uid)
}
