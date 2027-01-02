import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-groups-hangs'

// getGroups never answers: the view shows progress and the input stays usable.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { type: 'hang' })

  // act
  await SourceControl.show()
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'getGroups', 1)

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toBeVisible()
  await expect(progress).toBeVisible()
  await expect(treeItems).toHaveCount(0)
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
