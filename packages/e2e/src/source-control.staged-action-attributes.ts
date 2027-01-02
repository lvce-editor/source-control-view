import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.staged-action-attributes'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.css`, 'abc')
  await Workspace.setUri(tmpDir)
  await SourceControl.show({ waitUntilReady: true })

  // act
  await SourceControl.clickItem({ button: 'Stage', index: 1 })

  // assert
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const stagedGroup = treeItems.nth(0)
  const stagedFile = treeItems.nth(1)
  const unstageAllButton = stagedGroup.locator('.SourceControlButton[aria-label="Unstage All"][title="Unstage All"]')
  await expect(unstageAllButton).toHaveCount(1)
  const openFileButton = stagedFile.locator('.SourceControlButton[aria-label="Open File"][title="Open File"]')
  await expect(openFileButton).toHaveCount(1)
  const unstageButton = stagedFile.locator('.SourceControlButton[aria-label="Unstage Changes"][title="Unstage Changes"]')
  await expect(unstageButton).toHaveCount(1)
}
