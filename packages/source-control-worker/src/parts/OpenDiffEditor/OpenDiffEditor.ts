import * as OpenUri from '../OpenUri/OpenUri.ts'

export const openDiffEditor = async (before: string, afterPath: string, applicationId: string): Promise<void> => {
  // TODO handle error
  // TODO should only pass uris to diff editor, diff editor should then resolve file contents
  // The diff editor chooses side by side or inline mode from its own width.
  await OpenUri.openUri(`diff://data://${before}<->${afterPath}`, applicationId)
}
