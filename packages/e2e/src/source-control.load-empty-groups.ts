import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-empty-groups'

// Groups without files are not shown.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', {
    type: 'value',
    value: [
      { id: 'index', items: [], label: 'Staged Changes' },
      { id: 'working-tree', items: [], label: 'Changes' },
    ],
  })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(0)
  await expect(progress).toHaveCount(0)
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
