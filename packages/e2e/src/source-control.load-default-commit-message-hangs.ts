import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-default-commit-message-hangs'

// getDefaultCommitMessage never answers: the view stops waiting for the optional default commit message and shows the changes.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, Settings, SourceControl, Workspace }) => {
  // arrange
  await Settings.update({ 'sourceControl.providerMetadataTimeout': 100 })
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getDefaultCommitMessage', { type: 'hang' })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('b.txt')
  await expect(progress).toHaveCount(0)
}
