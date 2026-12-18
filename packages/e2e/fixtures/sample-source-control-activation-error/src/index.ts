import { activate } from '@lvce-editor/api'

await activate()

// The extension fails before it can register its source control provider.
throw new Error('Source control extension failed to activate')
