import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.refresh-badge-count-throws'

// A failing badge count during refresh does not prevent showing new changes.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await SourceControl.show()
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
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getBadgeCount', { message: 'Provider failed', type: 'throw' })
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getChangedFiles', { message: 'Provider failed', type: 'throw' })
  await Command.execute('ExtensionHost.executeCommand', 'chaos.setFiles', ['a.txt', 'b.txt', 'c.txt'])

  // act
  await Command.execute('Source Control.refresh')

  // assert
  await expect(treeItems).toHaveCount(4)
  await expect(firstItem).toHaveText('Changes3')
  await expect(secondItem).toHaveText('a.txt')
  await expect(thirdItem).toHaveText('b.txt')
  const fourthItem = treeItems.nth(3)
  await expect(fourthItem).toHaveText('c.txt')
  await expect(progress).toHaveCount(0)
}
