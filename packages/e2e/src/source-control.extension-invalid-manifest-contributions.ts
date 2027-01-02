import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.extension-invalid-manifest-contributions'

// Invalid icons, actions and buttons in a manifest are ignored and valid actions still work.
export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-invalid-manifest'))
  await Workspace.setUri(await FileSystem.getTmpDir())

  // act
  await SourceControl.show()
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(2)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes1')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('manifest.txt')
  await SourceControl.clickItem({ button: 'Stage', index: 1 })

  // assert
  await expect(treeItems).toHaveCount(2)
  await expect(firstItem).toHaveText('Staged Changes1')
  await expect(secondItem).toHaveText('manifest.txt')
  await expect(progress).toHaveCount(0)
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
