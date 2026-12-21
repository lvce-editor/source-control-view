import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.partially-staged-file-opens-index-vs-working-tree'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Main, SourceControl, Workspace }) => {
  // arrange
  await Main.closeAllEditors()
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/partial.css`, 'working tree content')
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'sampleSourceControl.stagePartially', 'partial.css')
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  // The file is listed under "Staged Changes" and under "Changes".
  const entries = Locator('.SourceControlItems .TreeItem', { hasText: 'partial.css' })
  await expect(entries).toHaveCount(2)
  const unstagedEntry = entries.nth(1)

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the unstaged changes.
  await unstagedEntry.click()

  // assert
  // Like VS Code, the unstaged changes compare the staged (index) version with the working tree.
  const tabTitle = Locator('.MainTab .TabTitle')
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(tabTitle).toHaveText('partial.css (Working Tree)')
  await expect(leftRows).toHaveText('index content')
  await expect(rightRows).toHaveText('working tree content')
}
