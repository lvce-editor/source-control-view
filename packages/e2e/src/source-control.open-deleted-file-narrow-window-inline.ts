import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.open-deleted-file-narrow-window-inline'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/deleted.css`, 'deleted')
  await Workspace.setUri(tmpDir)
  await Command.execute('Layout.handleResize', 760, 600)
  await SourceControl.show()
  const deletedFile = Locator('.SourceControlItems .TreeItem').nth(1)
  await expect(deletedFile).toHaveText('deleted.css')
  // Delete the file on disk while its row is still listed, like a deleted (D) file in git.
  await Command.execute('ExtensionHost.executeCommand', 'sampleSourceControl.discard', 'deleted.css')
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the deleted file.
  await deletedFile.click()

  // assert
  const inlineDiffEditor = Locator('.InlineDiffEditor')
  const deletedLine = Locator('.InlineDiffEditor .EditorRow.Deletion')
  const emptyInsertedRow = Locator('.InlineDiffEditor .EditorRow.Insertion')
  await expect(inlineDiffEditor).toBeVisible()
  await expect(deletedLine).toHaveText('head content')
  await expect(emptyInsertedRow).toHaveText('')
}
