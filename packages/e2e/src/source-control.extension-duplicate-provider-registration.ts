import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.extension-duplicate-provider-registration'

// Registering a provider id twice keeps the first registration.
export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-multiple-providers'))
  await Workspace.setUri(await FileSystem.getTmpDir())

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(4)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Healthy Changes1')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('healthy.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('Duplicate Changes1')
  const fourthItem = treeItems.nth(3)
  await expect(fourthItem).toHaveText('first.txt')
}
