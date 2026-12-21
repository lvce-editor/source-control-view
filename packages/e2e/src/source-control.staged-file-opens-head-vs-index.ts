import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.staged-file-opens-head-vs-index'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Main, SourceControl, Workspace }) => {
  // arrange
  await Main.closeAllEditors()
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/staged.css`, 'working tree content')
  await Workspace.setUri(tmpDir)
  // The staged version differs from the working tree, so the file is listed under "Staged Changes"
  // and under "Changes". The first entry is the staged one.
  await Command.execute('ExtensionHost.executeCommand', 'sampleSourceControl.stagePartially', 'staged.css')
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const entries = Locator('.SourceControlItems .TreeItem', { hasText: 'staged.css' })
  await expect(entries).toHaveCount(2)
  const stagedFile = entries.nth(0)

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the staged file.
  await stagedFile.click()

  // assert
  // Like VS Code, a staged file compares the HEAD version with the staged (index) version.
  const tabTitle = Locator('.MainTab .TabTitle')
  const leftRows = Locator('.DiffEditorContentLeft .DiffEditorRows')
  const rightRows = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(tabTitle).toHaveText('staged.css (Index)')
  await expect(leftRows).toHaveText('head content')
  await expect(rightRows).toHaveText('index content')
}
