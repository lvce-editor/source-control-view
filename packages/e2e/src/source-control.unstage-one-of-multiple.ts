import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.unstage-one-of-multiple'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'a', uri: `${tmpDir}/a.css` },
    { content: 'b', uri: `${tmpDir}/b.css` },
  ])
  await Workspace.setUri(tmpDir)
  await SourceControl.show({ waitUntilReady: true })
  await SourceControl.clickItem({ button: 'Stage', index: 1 })
  await SourceControl.clickItem({ button: 'Stage', index: 3 })

  // act
  await SourceControl.clickItem({ button: 'Unstage Changes', index: 1 })

  // assert
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const stagedGroup = treeItems.nth(0)
  const stagedFile = treeItems.nth(1)
  const changesGroup = treeItems.nth(2)
  const changedFile = treeItems.nth(3)
  await expect(treeItems).toHaveCount(4)
  await expect(stagedGroup).toHaveText('Staged Changes1')
  await expect(stagedFile).toHaveText('b.css')
  await expect(changesGroup).toHaveText('Changes1')
  await expect(changedFile).toHaveText('a.css')
}
