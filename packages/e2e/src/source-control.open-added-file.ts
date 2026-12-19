import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.open-added-file'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/added.css`, 'added')
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'sampleSourceControl.stage', 'added.css')
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const addedFile = Locator('.SourceControlItems .TreeItem', { hasText: 'added.css' })
  await expect(addedFile).toHaveCount(1)

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the added file.
  await addedFile.click()
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // assert
  const diffEditor = Locator('.DiffEditor')
  const emptyLeftRows = Locator('.DiffEditorContentLeft .EditorRow')
  const insertedLine = Locator('.DiffEditorContentRight .EditorRow.Insertion')
  const errorMessage = Locator('.DiffEditorErrorMessage')
  await expect(diffEditor).toBeVisible()
  // The empty left side is one blank row. The added line is the only insertion.
  await expect(emptyLeftRows).toHaveText('')
  await expect(insertedLine).toHaveText('added')
  await expect(errorMessage).toHaveCount(0)
}
