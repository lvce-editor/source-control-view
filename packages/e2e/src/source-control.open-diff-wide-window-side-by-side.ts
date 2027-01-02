import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.open-diff-wide-window-side-by-side'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'a', uri: `${tmpDir}/a.css` },
    { content: 'b', uri: `${tmpDir}/b.css` },
  ])
  await Workspace.setUri(tmpDir)
  await Command.execute('Layout.handleResize', 1600, 900)
  await SourceControl.show()
  const firstFile = Locator('.SourceControlItems .TreeItem').nth(1)
  await expect(firstFile).toHaveText('a.css')

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the diff.
  await firstFile.click()

  // assert
  const diffEditor = Locator('.DiffEditor')
  await expect(diffEditor).toBeVisible()
  const contentLeft = Locator('.DiffEditorContentLeft')
  const contentRight = Locator('.DiffEditorContentRight')
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  await expect(contentLeft).toBeVisible()
  await expect(contentRight).toBeVisible()
  await expect(inlineDiffEditor).toHaveCount(0)
}
