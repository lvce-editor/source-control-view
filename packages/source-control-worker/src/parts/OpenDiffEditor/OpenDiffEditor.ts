import * as OpenUri from '../OpenUri/OpenUri.ts'

interface DiffEditorFile {
  readonly deleted: boolean
  readonly file: string
  readonly groupId: string
  readonly providerId: string
  readonly root: string
}

// Names the HEAD version instead of embedding its content, so the tab uri, its tooltip and the
// restored editor state stay short. The diff view asks the provider for the content when it loads.
const getSourceControlUri = ({ file, groupId, providerId, root }: DiffEditorFile): string => {
  const query = new URLSearchParams({ file, group: groupId, provider: providerId, ref: 'HEAD', root })
  return `scm://?${query}`
}

// Deleted files have no working tree version: their right side is empty, like in VS Code.
// The tab title adds the version from the uri, for example "greeter.ts (Working Tree)".
const getDiffEditorUri = (diffEditorFile: DiffEditorFile): string => {
  const { deleted, file, root } = diffEditorFile
  const uriRight = deleted ? 'untitled://' : `${root}/${file}`
  return `diff://${getSourceControlUri(diffEditorFile)}<->${uriRight}`
}

export const openDiffEditor = async (diffEditorFile: DiffEditorFile, applicationId: string): Promise<void> => {
  // The diff editor chooses side by side or inline mode from its own width.
  await OpenUri.openUri(getDiffEditorUri(diffEditorFile), applicationId)
}
