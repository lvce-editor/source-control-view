import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.open-deleted-file'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/deleted.css`, 'deleted')
  await Workspace.setUri(tmpDir)
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const deletedFile = Locator('.SourceControlItems .TreeItem').nth(1)
  await expect(deletedFile).toHaveText('deleted.css')
  // Delete the file on disk while its row is still listed, like a deleted (D) file in git.
  await Command.execute('ExtensionHost.executeCommand', 'sampleSourceControl.discard', 'deleted.css')
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the deleted file.
  await deletedFile.click()
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // assert
  // The HEAD lines are all deletions on the left. diff-view renders the empty right side as one blank row.
  const diffEditor = Locator('.DiffEditor')
  const deletedLine = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  const emptyRightRows = Locator('.DiffEditorContentRight .EditorRow')
  const errorMessage = Locator('.DiffEditorErrorMessage')
  await expect(diffEditor).toBeVisible()
  await expect(deletedLine).toHaveText('head content')
  await expect(emptyRightRows).toHaveText('')
  await expect(errorMessage).toHaveCount(0)
}
