import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.discard-click'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'discard this file', uri: `${tmpDir}/discard.css` },
    { content: 'keep this file', uri: `${tmpDir}/preserve.css` },
  ])
  await Workspace.setUri(tmpDir)
  await SourceControl.show()

  const treeItems = Locator('.SourceControlItems .TreeItem')
  const discardItem = treeItems.nth(1)
  await expect(discardItem).toHaveText('discard.css')
  const discardIcon = discardItem.locator('.MaskIconDiscard')
  await expect(discardIcon).toBeVisible()

  // act: use the source-control row action command for this file.
  await SourceControl.clickItem({ button: 'Discard', index: 1 })

  // assert: only the selected file was removed from disk and the view.
  await expect(treeItems).toHaveCount(2)
  const entries = await FileSystem.readDir(tmpDir)
  const fileNames = entries.map((entry) => entry.name)
  if (fileNames.length !== 1 || !fileNames.includes('preserve.css')) {
    throw new Error(`expected only preserve.css to remain, got ${JSON.stringify(fileNames)}`)
  }
  const changesGroup = treeItems.nth(0)
  const preservedItem = treeItems.nth(1)
  await expect(changesGroup).toHaveText('Changes1')
  await expect(preservedItem).toHaveText('preserve.css')
}
