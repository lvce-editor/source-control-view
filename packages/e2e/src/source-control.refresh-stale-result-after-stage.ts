import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.refresh-stale-result-after-stage'

// A slow refresh started before staging does not overwrite the newer staged state.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await SourceControl.show()
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('b.txt')
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { id: 'refresh', times: 1, type: 'gate' })
  const slowRefresh = Command.execute('Source Control.refresh')
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'getGroups', 2)

  // act
  await SourceControl.clickItem({ button: 'Stage', index: 1 })
  await expect(firstItem).toHaveText('Staged Changes1')
  await Command.execute('ExtensionHost.executeCommand', 'chaos.release', 'refresh')
  await slowRefresh

  // assert
  await SourceControl.handleInput('render')
  await expect(treeItems).toHaveCount(4)
  await expect(firstItem).toHaveText('Staged Changes1')
  await expect(secondItem).toHaveText('a.txt')
  await expect(thirdItem).toHaveText('Changes1')
  const fourthItem = treeItems.nth(3)
  await expect(fourthItem).toHaveText('b.txt')
}
