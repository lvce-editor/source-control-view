import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.staged-file-tab-title'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Main, SourceControl, Workspace }) => {
  // arrange
  await Main.closeAllEditors()
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/staged.css`, 'staged')
  await Workspace.setUri(tmpDir)
  await Command.execute('ExtensionHost.executeCommand', 'sampleSourceControl.stage', 'staged.css')
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const stagedFile = Locator('.SourceControlItems .TreeItem', { hasText: 'staged.css' })
  await expect(stagedFile).toHaveCount(1)

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real row click path opens the staged file.
  await stagedFile.click()

  // assert
  const tab = Locator('.MainTab')
  const tabTitle = Locator('.MainTab .TabTitle')
  await expect(tabTitle).toHaveText('staged.css (Index)')
  await expect(tab).toHaveAttribute('title', `${tmpDir}/staged.css (Index)`)
}
