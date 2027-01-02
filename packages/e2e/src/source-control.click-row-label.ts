import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.click-row-label'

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

  // row 0 is the Changes group header, so row 7 is file-07.css
  const seventhRow = Locator('.SourceControlItems .TreeItem').nth(7)
  await expect(seventhRow).toHaveText('file-07.css')
  await expect(seventhRow).toHaveAttribute('data-index', '7')
  const label = seventhRow.locator('.Label')

  // act: click the label inside the row, as a user clicking the file name would
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify hit testing when the click target is a child of the row.
  await label.click()

  // assert
  const diffEditor = Locator('.DiffEditor')
  const changedContent = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(diffEditor).toBeVisible()
  await expect(changedContent).toContainText('content of file-07')
}
