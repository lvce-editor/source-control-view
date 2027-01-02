import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.input-unicode'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await SourceControl.show({ waitUntilReady: true })

  // act
  await SourceControl.handleInput('fix: café ☕')

  // assert
  const input = Locator('.SourceControl .InputBox')
  await expect(input).toHaveValue('fix: café ☕')
}
