import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-many-groups'

// A provider returning many groups is rendered without errors.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  const groups = Array.from({ length: 50 }, (_, index) => ({ id: `group-${index}`, items: [{ file: `file-${index}.txt` }], label: `Group ${index}` }))
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { type: 'value', value: groups })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Group 01')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('file-0.txt')
  await expect(progress).toHaveCount(0)
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
