import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-groups-hangs-then-recovers'

// After getGroups did not answer, a workspace refresh loads the changes.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Layout, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { times: 1, type: 'hang' })
  await SourceControl.show()
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'getGroups', 1)

  // act
  await Layout.handleWorkspaceRefresh()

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
