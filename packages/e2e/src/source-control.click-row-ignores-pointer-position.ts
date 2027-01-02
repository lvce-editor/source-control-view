import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.click-row-ignores-pointer-position'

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

  await SourceControl.show()

  // row 0 is the Changes group header, so row 3 is file-03.css
  const thirdRow = Locator('.SourceControlItems .TreeItem').nth(3)
  await expect(thirdRow).toHaveText('file-03.css')

  // act: dispatch a click on row 3 whose coordinates point outside the list.
  // The opened file must come from the clicked row, not from the pointer position,
  // so clicks near a row edge cannot resolve to a neighboring row.
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- Dispatch a click with explicit coordinates on the row element.
  await thirdRow.dispatchEvent('click', { bubbles: true, clientX: 0, clientY: 0 } as unknown as string)

  // assert
  const diffEditor = Locator('.DiffEditor')
  const changedContent = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(diffEditor).toBeVisible()
  await expect(changedContent).toContainText('content of file-03')
}
