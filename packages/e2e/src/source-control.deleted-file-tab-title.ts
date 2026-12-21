import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.deleted-file-tab-title'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Main, SourceControl, Workspace }) => {
  // arrange
  await Main.closeAllEditors()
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

  // assert
  // A deleted file has no working tree version, so the title comes from the source control uri.
  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  const deletedLine = Locator('.DiffEditorContentLeft .EditorRow.Deletion')
  await expect(tabTitle).toHaveText('deleted.css (Deleted)')
  await expect(tab).toHaveAttribute('title', `${tmpDir}/deleted.css (Deleted)`)
  await expect(deletedLine).toHaveText('head content')
}
