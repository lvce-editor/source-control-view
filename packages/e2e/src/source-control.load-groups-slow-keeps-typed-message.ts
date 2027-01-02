import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-groups-slow-keeps-typed-message'

// A message typed while the provider is slow is kept when the changes arrive.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { id: 'load', type: 'gate' })
  await SourceControl.show()
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'getGroups', 1)
  await SourceControl.handleInput('typed while loading')

  // act
  await Command.execute('ExtensionHost.executeCommand', 'chaos.release', 'load')

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('b.txt')
  await expect(input).toHaveValue('typed while loading')
  await expect(progress).toHaveCount(0)
}
