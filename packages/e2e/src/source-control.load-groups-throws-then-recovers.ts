import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-groups-throws-then-recovers'

// After a failed load, a workspace refresh loads the changes again.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Layout, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { message: 'Repository is busy', times: 1, type: 'throw' })
  await SourceControl.show()
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const message = Locator('.Viewlet.SourceControl > .Message')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(message).toHaveText('Repository is busy')

  // act
  await Layout.handleWorkspaceRefresh()

  // assert
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('b.txt')
  await expect(message).toHaveCount(0)
  await expect(progress).toHaveCount(0)
}
