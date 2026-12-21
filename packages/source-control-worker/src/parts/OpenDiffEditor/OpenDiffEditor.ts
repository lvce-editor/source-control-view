import * as OpenUri from '../OpenUri/OpenUri.ts'

interface DiffEditorFile {
  readonly deleted: boolean
  readonly file: string
  readonly groupId: string
  // Whether the file also has staged changes, so that its unstaged changes are compared with the index.
  readonly hasStagedChanges?: boolean
  readonly providerId: string
  readonly root: string
}

// The group of staged files, as named by the git provider.
const indexGroupId = 'index'

const headRef = 'HEAD'
const indexRef = 'INDEX'

// Names a version instead of embedding its content, so the tab uri, its tooltip and the
// restored editor state stay short. The diff view asks the provider for the content when it loads.
const getSourceControlUri = ({ file, groupId, providerId, root }: DiffEditorFile, ref: string): string => {
  const query = new URLSearchParams({ file, group: groupId, provider: providerId, ref, root })
  return `scm://?${query}`
}

// Like VS Code, a staged file compares HEAD with the index, and the unstaged changes of a
// partially staged file compare the index with the working tree. Other files compare HEAD
// with the working tree. Deleted files have no new version: their right side is empty.
// The tab title adds the version, for example "greeter.ts (Working Tree)" or "greeter.ts (Index)".
const getDiffEditorUri = (diffEditorFile: DiffEditorFile): string => {
  const { deleted, file, groupId, hasStagedChanges, root } = diffEditorFile
  if (groupId === indexGroupId) {
    const uriRight = deleted ? 'untitled://' : getSourceControlUri(diffEditorFile, indexRef)
    return `diff://${getSourceControlUri(diffEditorFile, headRef)}<->${uriRight}`
  }
  const uriLeft = getSourceControlUri(diffEditorFile, hasStagedChanges ? indexRef : headRef)
  const uriRight = deleted ? 'untitled://' : `${root}/${file}`
  return `diff://${uriLeft}<->${uriRight}`
}

export const openDiffEditor = async (diffEditorFile: DiffEditorFile, applicationId: string): Promise<void> => {
  // The diff editor chooses side by side or inline mode from its own width.
  await OpenUri.openUri(getDiffEditorUri(diffEditorFile), applicationId)
}
