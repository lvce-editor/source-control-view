import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.click-row-with-multiline-input'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles(
    Array.from({ length: 12 }, (_item, index) => {
      const number = String(index + 1).padStart(2, '0')
      return { content: `content of file-${number}`, uri: `${tmpDir}/file-${number}.css` }
    }),
  )
  await Workspace.setUri(tmpDir)

  await SourceControl.show({ waitUntilReady: true })

  // arrange: a multi-line commit message makes the header taller than the default
  await SourceControl.handleInput('first line\nsecond line\nthird line')
  const input = Locator('.SourceControl textarea.InputBox')
  await expect(input).toHaveValue('first line\nsecond line\nthird line')

  const treeItems = Locator('.SourceControlItems .TreeItem')
  const fourthRow = treeItems.nth(4)
  await expect(fourthRow).toHaveText('file-04.css')

  // act: click the middle of row 4 (row 0 is the Changes group header)
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify row hit-testing with a taller header.
  await fourthRow.click()

  // assert
  const diffEditor = Locator('.DiffEditor')
  const changedContent = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(diffEditor).toBeVisible()
  await expect(changedContent).toContainText('content of file-04')
}
