import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.selected-row-actions'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'first file', uri: `${tmpDir}/a.css` },
    { content: 'second file', uri: `${tmpDir}/b.css` },
  ])
  await Workspace.setUri(tmpDir)
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))

  const selectedFileItem = Locator('.SourceControlItems .TreeItem').nth(1)
  const otherFileItem = Locator('.SourceControlItems .TreeItem').nth(2)
  await expect(selectedFileItem).toHaveText('a.css')
  await expect(otherFileItem).toHaveText('b.css')

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Select a file row through the real row click path.
  await selectedFileItem.click()
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Move the pointer off the rows while keeping the selection.
  await Locator('.SourceControl textarea.InputBox').click()
  await new Promise((resolve) => setTimeout(resolve, 500))

  // assert
  const activeItem = Locator('.SourceControlItems .TreeItemActive')
  await expect(activeItem).toHaveText('a.css')
  const selectedButton = selectedFileItem.locator('.SourceControlButtons .SourceControlButton').nth(0)
  await expect(selectedButton).toBeVisible()
  // toBeHidden only checks that no element matches, so check the buttons container's computed display instead.
  const otherButtons = otherFileItem.locator('.SourceControlButtons').nth(0)
  await expect(otherButtons).toHaveCSS('display', 'none')
}
