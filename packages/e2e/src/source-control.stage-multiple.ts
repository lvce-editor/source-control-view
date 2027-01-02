import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.stage-multiple'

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

  // act
  await SourceControl.clickItem({ button: 'Stage', index: 3 })

  // assert
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const stagedGroup = treeItems.nth(0)
  const firstFile = treeItems.nth(1)
  const secondFile = treeItems.nth(2)
  await expect(treeItems).toHaveCount(3)
  await expect(stagedGroup).toHaveText('Staged Changes2')
  await expect(firstFile).toHaveText('a.css')
  await expect(secondFile).toHaveText('b.css')
}
