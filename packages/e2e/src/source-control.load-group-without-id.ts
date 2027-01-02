import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-group-without-id'

// A group without a string id is skipped.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', {
    type: 'value',
    value: [
      { items: [{ file: 'x.txt' }], label: 'No Id' },
      { id: 42, items: [{ file: 'y.txt' }], label: 'Numeric Id' },
      { id: 'changes', items: [{ file: 'ok.txt' }], label: 'Changes' },
    ],
  })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(2)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes1')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('ok.txt')
  await expect(progress).toHaveCount(0)
}
