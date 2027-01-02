import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-special-characters'

// File names and group labels with markup and url characters are shown literally.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', {
    type: 'value',
    value: [{ id: 'changes', items: [{ file: '<img src=x onerror=alert(1)>.txt' }, { file: 'a#b%20c?d.txt' }], label: '<b>Changes</b>' }],
  })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('<b>Changes</b>2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('<img src=x onerror=alert(1)>.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('a#b%20c?d.txt')
  await expect(progress).toHaveCount(0)
}
