import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.handle-new-line'

// Requires the integrated Source Control view, Git provider, and workspace fixture.
export const skip = 1

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // act
  await SourceControl.handleInput('abc\ndef\n')

  // assert
  const input = Locator(`.SourceControl .InputBox`)
  await expect(input).toBeVisible()
  await expect(input).toHaveValue('abc\ndef\n')
  await expect(input).toHaveCSS('height', '60px')
}
