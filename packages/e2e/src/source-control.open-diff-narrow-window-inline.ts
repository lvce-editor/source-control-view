import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.open-diff-narrow-window-inline'

// The diff view chooses inline mode from its own width. Enable this once the
// bundled @lvce-editor/server ships a diff-view version with that behavior.
export const skip = 1

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'a', uri: `${tmpDir}/a.css` },
    { content: 'b', uri: `${tmpDir}/b.css` },
  ])
  await Workspace.setUri(tmpDir)
  await Command.execute('Layout.handleResize', 760, 600)
  await SourceControl.show()
  const firstFile = Locator('.SourceControlItems .TreeItem').nth(1)
  await expect(firstFile).toHaveText('a.css')

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the diff.
  await firstFile.click()

  // assert
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  await expect(inlineDiffEditor).toBeVisible()
  const contentLeft = Locator('.DiffEditorContentLeft')
  await expect(contentLeft).toHaveCount(0)
}
