import { activate, registerCommand, registerSourceControlProvider } from '@lvce-editor/api'

// A source control provider for robustness tests. Each provider method and
// command can be configured to return a value, throw, hang or wait for an explicit
// release from the test. The provider can also be disposed, like an extension that
// stops providing source control while the view is open.

type Behavior =
  | { readonly type: 'value'; readonly value: unknown; readonly times?: number }
  | { readonly type: 'throw'; readonly message: string; readonly times?: number }
  | { readonly type: 'throwValue'; readonly value: unknown; readonly times?: number }
  | { readonly type: 'hang'; readonly times?: number }
  | { readonly type: 'gate'; readonly id: string; readonly times?: number }

interface PendingGate {
  readonly id: string
  readonly run: (behavior?: Behavior) => void
}

const behaviors: Record<string, Behavior & { remaining?: number }> = Object.create(null)
const calls: Record<string, number> = Object.create(null)
const pendingGates: PendingGate[] = []
const callWaiters: { readonly method: string; readonly count: number; readonly resolve: () => void }[] = []

let workingTree: string[] = ['a.txt', 'b.txt']
let index: string[] = []
let initialized = false

// Workspaces named workspace-<name> start with a single file <name>.txt, so tests can
// tell which workspace a result belongs to.
const initialize = (root: unknown): void => {
  if (initialized) {
    return
  }
  initialized = true
  const baseName = typeof root === 'string' ? root.slice(root.lastIndexOf('/') + 1) : ''
  if (baseName.startsWith('workspace-')) {
    workingTree = [`${baseName.slice('workspace-'.length)}.txt`]
  }
}
let committedMessages: string[] = []

const toItem = (file: string): unknown => ({
  file,
  icon: '',
  iconTitle: '',
})

const defaults: Record<string, (...args: readonly any[]) => unknown> = {
  acceptInput(message: string): boolean {
    committedMessages = [...committedMessages, message]
    index = []
    return true
  },
  commit(message: string): void {
    committedMessages = [...committedMessages, message]
    index = []
  },
  discard(file: string): void {
    workingTree = workingTree.filter((item) => item !== file)
  },
  generateCommitMessage(): string {
    return 'generated message'
  },
  getBadgeCount(): number {
    return workingTree.length + index.length
  },
  getChangedFiles(): readonly unknown[] {
    return workingTree.map(toItem)
  },
  getCurrentBranch(): string {
    return 'main'
  },
  getDefaultCommitMessage(): string {
    return ''
  },
  getFeatures(): unknown {
    return {}
  },
  getFileBefore(): string {
    return 'before'
  },
  getGroups(root: string): readonly unknown[] {
    initialize(root)
    return [
      {
        id: 'index',
        items: index.map(toItem),
        label: 'Staged Changes',
      },
      {
        id: 'working-tree',
        items: workingTree.map(toItem),
        label: 'Changes',
      },
    ]
  },
  getProgress(): boolean {
    return false
  },
  isActive(): boolean {
    return true
  },
  stage(file: string): void {
    if (!workingTree.includes(file)) {
      return
    }
    workingTree = workingTree.filter((item) => item !== file)
    index = [...index, file]
  },
  unstage(file: string): void {
    if (!index.includes(file)) {
      return
    }
    index = index.filter((item) => item !== file)
    workingTree = [...workingTree, file]
  },
}

const takeBehavior = (method: string): Behavior | undefined => {
  const behavior = behaviors[method]
  if (!behavior) {
    return undefined
  }
  if (typeof behavior.remaining === 'number') {
    behavior.remaining--
    if (behavior.remaining <= 0) {
      delete behaviors[method]
    }
  }
  return behavior
}

const apply = (method: string, behavior: Behavior | undefined, args: readonly unknown[]): unknown => {
  if (!behavior) {
    return defaults[method](...args)
  }
  switch (behavior.type) {
    case 'gate': {
      // Like a slow provider, take the snapshot when the call starts and deliver it on release.
      let snapshot: () => unknown
      try {
        const value = defaults[method](...args)
        snapshot = (): unknown => value
      } catch (error) {
        snapshot = (): unknown => {
          throw error
        }
      }
      return new Promise((resolve, reject) => {
        pendingGates.push({
          id: behavior.id,
          run(releaseBehavior?: Behavior): void {
            try {
              resolve(releaseBehavior ? apply(method, releaseBehavior, args) : snapshot())
            } catch (error) {
              reject(error)
            }
          },
        })
      })
    }
    case 'hang':
      return new Promise(() => {})
    case 'throw':
      throw new Error(behavior.message)
    case 'throwValue':
      throw behavior.value
    case 'value':
      return behavior.value
    default:
      return defaults[method](...args)
  }
}

const notifyCallWaiters = (): void => {
  for (const waiter of [...callWaiters]) {
    if ((calls[waiter.method] || 0) >= waiter.count) {
      callWaiters.splice(callWaiters.indexOf(waiter), 1)
      waiter.resolve()
    }
  }
}

// Resolves once a provider method has been called at least `count` times.
const waitForCalls = async (method: string, count: number): Promise<number> => {
  if ((calls[method] || 0) < count) {
    await new Promise<void>((resolve) => {
      callWaiters.push({ count, method, resolve })
    })
  }
  return calls[method]
}

const run = (method: string, ...args: readonly unknown[]): unknown => {
  calls[method] = (calls[method] || 0) + 1
  notifyCallWaiters()
  return apply(method, takeBehavior(method), args)
}

const configure = (method: string, behavior: Behavior | null): void => {
  if (!behavior) {
    delete behaviors[method]
    return
  }
  behaviors[method] = { ...behavior, remaining: behavior.times }
}

const release = (id: string, behavior?: Behavior): number => {
  const matching = pendingGates.filter((gate) => gate.id === id)
  for (const gate of matching) {
    pendingGates.splice(pendingGates.indexOf(gate), 1)
    gate.run(behavior)
  }
  return matching.length
}

await activate()

const provider = registerSourceControlProvider({
  acceptInput: (message: string) => run('acceptInput', message),
  generateCommitMessage: () => run('generateCommitMessage'),
  getBadgeCount: () => run('getBadgeCount'),
  getChangedFiles: () => run('getChangedFiles'),
  getCurrentBranch: (cwd: string) => run('getCurrentBranch', cwd),
  getDefaultCommitMessage: (cwd: string) => run('getDefaultCommitMessage', cwd),
  getFeatures: () => run('getFeatures'),
  getFileBefore: (uri: string) => run('getFileBefore', uri),
  getGroups: (cwd: string) => run('getGroups', cwd),
  getProgress: () => run('getProgress'),
  id: 'chaos',
  isActive: (scheme: string, root: string) => run('isActive', scheme, root),
} as any)

registerCommand({
  execute: configure,
  id: 'chaos.configure',
})
registerCommand({
  execute(): void {
    provider.dispose()
  },
  id: 'chaos.disposeProvider',
})
registerCommand({
  execute: release,
  id: 'chaos.release',
})
registerCommand({
  execute: (method: string) => calls[method] || 0,
  id: 'chaos.getCalls',
})
registerCommand({
  execute: waitForCalls,
  id: 'chaos.waitForCalls',
})
registerCommand({
  execute(newWorkingTree: string[], newIndex: string[] = []): void {
    initialized = true
    workingTree = [...newWorkingTree]
    index = [...newIndex]
  },
  id: 'chaos.setFiles',
})
registerCommand({
  execute: (file: string) => run('stage', file),
  id: 'chaos.stage',
})
registerCommand({
  execute: (file: string) => run('unstage', file),
  id: 'chaos.unstage',
})
registerCommand({
  execute: (file: string) => run('discard', file),
  id: 'chaos.discard',
})
registerCommand({
  execute: (message: string) => run('commit', message),
  id: 'chaos.commit',
})
