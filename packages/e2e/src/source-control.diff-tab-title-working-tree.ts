import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.diff-tab-title-working-tree'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, SourceControl, Workspace }) => {
  // arrange
  await Main.closeAllEditors()
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/modified.css`, 'modified')
  await Workspace.setUri(tmpDir)
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const modifiedFile = Locator('.SourceControlItems .TreeItem').nth(1)
  await expect(modifiedFile).toHaveText('modified.css')

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the diff.
  await modifiedFile.click()

  // assert
  // Like VS Code, the title names the compared version and the tooltip shows the file path.
  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(tabTitle).toHaveText('modified.css (Working Tree)')
  await expect(tab).toHaveAttribute('title', `${tmpDir}/modified.css (Working Tree)`)
  // The diff view loads the HEAD version from the provider instead of reading it from the tab uri.
  await expect(leftRows).toHaveText('head content')
  await expect(rightRows).toHaveText('modified')
}
