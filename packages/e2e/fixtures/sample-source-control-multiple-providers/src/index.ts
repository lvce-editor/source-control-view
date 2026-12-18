import { activate, registerSourceControlProvider } from '@lvce-editor/api'

await activate()

registerSourceControlProvider({
  getChangedFiles: () => [],
  getGroups: () => [{ id: 'healthy-changes', items: [{ file: 'healthy.txt' }], label: 'Healthy Changes' }],
  id: 'healthy',
  isActive: () => true,
})

registerSourceControlProvider({
  getBadgeCount: () => {
    throw new Error('Broken provider cannot count changes')
  },
  getChangedFiles: () => {
    throw new Error('Broken provider cannot list changes')
  },
  getCurrentBranch: () => {
    throw new Error('Broken provider has no branch')
  },
  getGroups: () => {
    throw new Error('Broken provider cannot read repository state')
  },
  id: 'broken',
  isActive: () => true,
})

registerSourceControlProvider({
  getChangedFiles: () => [],
  getGroups: () => [{ id: 'duplicate-changes', items: [{ file: 'first.txt' }], label: 'Duplicate Changes' }],
  id: 'duplicate',
  isActive: () => true,
})

// Registering the same provider id twice fails, the first registration stays active.
try {
  registerSourceControlProvider({
    getChangedFiles: () => [],
    getGroups: () => [{ id: 'duplicate-changes', items: [{ file: 'second.txt' }], label: 'Duplicate Changes' }],
    id: 'duplicate',
    isActive: () => true,
  })
} catch {
  // expected
}
