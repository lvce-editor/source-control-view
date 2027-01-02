import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.stage-hangs-other-files-still-work'

// A stage operation that never finishes does not block staging other files.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await SourceControl.show()
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('b.txt')
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'stage', { times: 1, type: 'hang' })

  // act
  void SourceControl.clickItem({ button: 'Stage', index: 1 })
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'stage', 1)
  await SourceControl.clickItem({ button: 'Stage', index: 2 })

  // assert
  await expect(firstItem).toHaveText('Staged Changes1')
  await expect(secondItem).toHaveText('b.txt')
  await expect(thirdItem).toHaveText('Changes1')
  const fourthItem = treeItems.nth(3)
  await expect(fourthItem).toHaveText('a.txt')
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
