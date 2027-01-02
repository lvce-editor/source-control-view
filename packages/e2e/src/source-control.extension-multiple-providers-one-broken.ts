import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.extension-multiple-providers-one-broken'

// A broken provider does not hide the changes of other providers.
export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-multiple-providers'))
  await Workspace.setUri(await FileSystem.getTmpDir())

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const message = Locator('.Viewlet.SourceControl > .Message')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Healthy Changes1')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('healthy.txt')
  await expect(message).toHaveCount(0)
  await expect(progress).toHaveCount(0)
}
