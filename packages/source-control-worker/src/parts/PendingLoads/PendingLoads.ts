const activeLoads = new Map<number, number>()
const waiters = new Map<number, PromiseWithResolvers<void>>()

export const hasPendingLoad = (uid: number): boolean => {
  return activeLoads.has(uid)
}

export const notifyWaiters = (uid: number): void => {
  const waiter = waiters.get(uid)
  waiters.delete(uid)
  waiter?.resolve()
}

// Resolves when the next load of the view finishes or when the view is disposed.
export const waitForNextChange = (uid: number): Promise<void> => {
  const waiter = waiters.get(uid) || Promise.withResolvers<void>()
  waiters.set(uid, waiter)
  return waiter.promise
}

export const trackLoad = async (uid: number, load: () => Promise<void>): Promise<void> => {
  activeLoads.set(uid, (activeLoads.get(uid) || 0) + 1)
  try {
    await load()
  } finally {
    const remaining = (activeLoads.get(uid) || 0) - 1
    if (remaining > 0) {
      activeLoads.set(uid, remaining)
    } else {
      activeLoads.delete(uid)
    }
    notifyWaiters(uid)
  }
}
