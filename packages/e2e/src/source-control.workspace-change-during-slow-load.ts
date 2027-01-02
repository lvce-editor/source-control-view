import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.workspace-change-during-slow-load'

// Switching the workspace while the provider is slow shows the changes of the new workspace.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Layout, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.mkdir(`${tmpDir}/workspace-first`)
  await FileSystem.mkdir(`${tmpDir}/workspace-second`)
  await Workspace.setUri(`${tmpDir}/workspace-first`)
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { id: 'first', type: 'gate' })
  await SourceControl.show()
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'getGroups', 1)

  // act
  await Workspace.setUri(`${tmpDir}/workspace-second`)
  await Layout.handleWorkspaceRefresh()

  // assert
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(treeItems).toHaveCount(2)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes1')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('second.txt')
  await expect(progress).toHaveCount(0)
}
