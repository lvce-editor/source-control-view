import {
  activate as activateExtensionApi,
  readDirWithFileTypes,
  readFile,
  registerCommand,
  registerSourceControlProvider,
  remove,
} from '@lvce-editor/api'

const id = 'sample-source-control-provider' // TODO name it just sample-source-control-provider
const label = 'Sample Source Control'
const rootUri = ''
let currentRootUri = ''

const IconType = {
  Modified: 0,
  Added: 1,
  Deleted: 2,
  Renamed: 3,
  Copied: 4,
  Untracked: 5,
  Ignored: 6,
  Conflict: 7,
}

const staged = Object.create(null)
// Files with staged and unstaged changes: listed under "Staged Changes" and under "Changes".
const partiallyStaged = Object.create(null)
const committed = Object.create(null)

const renamedFilesMap = Object.create(null)

let currentBranch = 'main'

const decorations = {
  'added.css': {
    icon: IconType.Added,
    iconTitle: 'Added',
  },
  'conflict.css': {
    icon: IconType.Conflict,
    iconTitle: 'Conflict',
  },
  'copied.css': {
    icon: IconType.Copied,
    iconTitle: 'Copied',
  },
  'deleted.css': {
    icon: IconType.Deleted,
    iconTitle: 'Deleted',
    strikeThrough: true,
  },
  'ignored.css': {
    icon: IconType.Ignored,
    iconTitle: 'Ignored',
  },
  'modified.css': {
    icon: IconType.Modified,
    iconTitle: 'Modified',
  },
  'renamed.css': {
    icon: IconType.Renamed,
    iconTitle: 'Renamed',
  },
  'untracked.css': {
    icon: IconType.Untracked,
    iconTitle: 'Untracked',
  },
}

const toChangedItem = (dirent, root) => {
  const absoluteUri = `${root}/${dirent.name}`
  if (dirent.name in decorations) {
    return {
      file: dirent.name,
      icon: decorations[dirent.name].icon,
      iconTitle: decorations[dirent.name].iconTitle,
      strikeThrough: decorations[dirent.name].strikeThrough,
      type: 8,
    }
  }
  if (absoluteUri in renamedFilesMap) {
    return {
      file: dirent.name,
      icon: IconType.Renamed,
      iconTitle: '',
      type: 8,
    }
  }
  return {
    file: dirent.name,
    icon: IconType.Untracked,
    iconTitle: '',
    type: 8,
  }
}

const toStagedItem = (dirent, root) => {
  return toChangedItem(dirent, root)
}

const isStaged = (dirent) => {
  return dirent.name in staged || dirent.name in partiallyStaged
}

const isCommitted = (dirent) => {
  return dirent.name in committed
}

const isChanged = (dirent) => {
  if (isCommitted(dirent)) {
    return false
  }
  if (dirent.name in partiallyStaged) {
    return true
  }
  if (isStaged(dirent)) {
    return false
  }
  return true
}

const getGroups = async (root) => {
  currentRootUri = root
  const dirents = await readDirWithFileTypes(root)
  const changed = dirents.filter(isChanged).map((item) => toChangedItem(item, root))
  const staged = dirents.filter(isStaged).map((item) => toStagedItem(item, root))
  const groups = [
    {
      id: 'merge',
      label: 'Merge',
      items: [],
    },
    {
      id: 'index',
      label: 'Staged Changes',
      items: staged,
    },
    {
      id: 'working-tree',
      label: 'Changes',
      items: changed,
    },
    {
      id: 'untracked',
      label: 'Changes',
      items: [],
    },
  ]
  return groups
}

const getChangedFiles = () => {
  return []
}

const getCurrentBranch = () => {
  return currentBranch
}

const checkout = (branch) => {
  currentBranch = branch
}

const stage = (path) => {
  staged[path] = true
}

const stagePartially = (path) => {
  partiallyStaged[path] = true
}

const unstage = (path) => {
  delete staged[path]
  delete partiallyStaged[path]
}

const unstageAll = () => {
  for (const path in staged) {
    unstage(path)
  }
}

const commit = (path) => {
  committed[path] = true
  delete staged[path]
  delete partiallyStaged[path]
}

const commitAll = () => {
  for (const path in staged) {
    commit(path)
  }
  for (const path in partiallyStaged) {
    commit(path)
  }
}

const acceptInput = () => {
  commitAll()
}

// Like git, files that are added or untracked have no HEAD version.
const getHeadContent = (path) => {
  const decoration = decorations[path]
  if (decoration && (decoration.icon === IconType.Added || decoration.icon === IconType.Untracked)) {
    return ''
  }
  return 'head content'
}

// The INDEX ref asks for the staged version of a file. Like git, a fully staged file has the
// working tree content in the index, a partially staged file has different content in the
// index and an unstaged file has the HEAD content in the index.
const getIndexContent = async (path) => {
  if (path in partiallyStaged) {
    return 'index content'
  }
  if (path in staged) {
    return readFile(`${currentRootUri}/${path}`)
  }
  return getHeadContent(path)
}

const getFileBefore = async (path, ref) => {
  if (ref === 'INDEX') {
    return getIndexContent(path)
  }
  return getHeadContent(path)
}

const dispose = () => {}

const isActive = () => {
  return true
}

const sampleSourceControlProvider = {
  id,
  label,
  rootUri,
  getGroups,
  getChangedFiles,
  getCurrentBranch,
  stage,
  unstage,
  acceptInput,
  getFileBefore,
  dispose,
  isActive,
}

const rename = (oldUri, newUri) => {
  renamedFilesMap[newUri] = oldUri
}

const activate = async () => {
  await activateExtensionApi()
  registerSourceControlProvider(sampleSourceControlProvider)
  registerCommand({
    id: 'sampleSourceControl.stage',
    execute: stage,
  })
  registerCommand({
    id: 'sampleSourceControl.stagePartially',
    execute: stagePartially,
  })
  registerCommand({
    id: 'sampleSourceControl.unstage',
    execute: unstage,
  })
  registerCommand({
    id: 'sampleSourceControl.unstageAll',
    execute: unstageAll,
  })
  registerCommand({
    id: 'sampleSourceControl.rename',
    execute: rename,
  })
  registerCommand({
    id: 'sampleSourceControl.discard',
    execute: async (file) => {
      await remove(`${currentRootUri}/${file}`)
    },
  })
  registerCommand({
    id: 'sampleSourceControl.checkout',
    execute: checkout,
  })
}

await activate()
