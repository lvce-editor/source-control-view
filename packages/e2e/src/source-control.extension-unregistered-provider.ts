import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.extension-unregistered-provider'

// An extension that declares but never registers a provider does not leave the view loading.
export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-unregistered-provider'))
  await Workspace.setUri(await FileSystem.getTmpDir())

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const message = Locator('.Viewlet.SourceControl > .Message')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(message).toBeVisible()
  await expect(treeItems).toHaveCount(0)
  await expect(progress).toHaveCount(0)
}
