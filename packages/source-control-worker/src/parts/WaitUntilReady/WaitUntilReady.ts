import * as PendingLoads from '../PendingLoads/PendingLoads.ts'
import * as SourceControlStates from '../SourceControlStates/SourceControlStates.ts'

const isReady = (uid: number): boolean => {
  const states = SourceControlStates.get(uid) as ReturnType<typeof SourceControlStates.get> | undefined
  if (!states) {
    // A disposed view never loads, so there is nothing left to wait for.
    return true
  }
  const { newState } = states
  const { loading } = newState
  return !loading && !PendingLoads.hasPendingLoad(uid)
}

// The view is created in the loading state and the content is loaded by a later
// command, so waiting only for loads that already started would resolve too early.
export const waitUntilReady = async (uid: number): Promise<void> => {
  while (!isReady(uid)) {
    await PendingLoads.waitForNextChange(uid)
  }
}
