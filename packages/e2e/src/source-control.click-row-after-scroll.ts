import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.click-row-after-scroll'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  const contents = Array.from(Array(40), (_item, index) => index + 1)
  await Promise.all(
    contents.map((number) => {
      const padded = String(number).padStart(2, '0')
      return FileSystem.writeFile(`${tmpDir}/file-${padded}.css`, `content of file-${padded}`)
    }),
  )
  await Workspace.setUri(tmpDir)

  await SourceControl.show({ waitUntilReady: true })

  // act: scroll the list down so the rows are offset from the top of the view
  await Command.execute('Source Control.handleWheel', 0, 200)
  const firstVisibleRow = Locator('.SourceControlItems .TreeItem').nth(0)
  await expect(firstVisibleRow).toHaveText('file-09.css')

  const target = Locator('.SourceControlItems .TreeItem', { hasText: 'file-15.css' })
  await expect(target).toBeVisible()

  // act: click the visible row after scrolling
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify row hit-testing after the list is scrolled.
  await target.click()

  // assert
  const diffEditor = Locator('.DiffEditor')
  const changedContent = Locator('.DiffEditorContentRight .DiffEditorRows')
  await expect(diffEditor).toBeVisible()
  await expect(changedContent).toContainText('content of file-15')
}
