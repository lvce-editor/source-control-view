import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.accept-input-hangs-keeps-view-usable'

// A commit that never finishes does not block editing the message.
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
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'acceptInput', { type: 'hang' })
  await SourceControl.handleInput('my commit')

  // act
  void SourceControl.acceptInput()
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'acceptInput', 1)

  // assert
  await expect(treeItems).toHaveCount(3)
  await expect(firstItem).toHaveText('Changes2')
  await expect(secondItem).toHaveText('a.txt')
  await expect(thirdItem).toHaveText('b.txt')
  await SourceControl.handleInput('edited message')
  await expect(input).toHaveValue('edited message')
}
