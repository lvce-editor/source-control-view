import { activate, registerCommand, registerSourceControlProvider } from '@lvce-editor/api'

let initializedUri = ''
await activate()
registerSourceControlProvider({
  id: 'sample-source-control-empty-action',
  isActive: (_scheme: string, root: string): boolean => root === initializedUri,
  getChangedFiles: () => [],
})
registerCommand({
  id: 'sampleSourceControl.initialize',
  execute({ uri }: { readonly uri: string }): void {
    initializedUri = uri
  },
})
