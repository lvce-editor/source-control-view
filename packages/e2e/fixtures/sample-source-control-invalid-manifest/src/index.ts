import { activate, registerCommand, registerSourceControlProvider } from '@lvce-editor/api'

let staged = false

await activate()

registerSourceControlProvider({
  getChangedFiles: () => [],
  getGroups: () => [
    { id: 'index', items: staged ? [{ file: 'manifest.txt', icon: 0 }] : [], label: 'Staged Changes' },
    { id: 'working-tree', items: staged ? [] : [{ file: 'manifest.txt', icon: 1 }], label: 'Changes' },
  ],
  id: 'invalid-manifest',
  isActive: () => true,
})

registerCommand({
  execute(): void {
    staged = true
  },
  id: 'invalidManifest.stage',
})
