import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.commit-multiple'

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
  await SourceControl.handleInput('commit both files')

  // act
  await SourceControl.acceptInput()

  // assert
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const input = Locator('.SourceControl .InputBox')
  await expect(treeItems).toHaveCount(0)
  await expect(input).toHaveValue('')
}
