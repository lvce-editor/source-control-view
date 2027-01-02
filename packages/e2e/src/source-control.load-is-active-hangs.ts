import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-is-active-hangs'

// isActive never answers: the view stays visible and the input usable.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'isActive', { type: 'hang' })

  // act
  await SourceControl.show()
  await Command.execute('ExtensionHost.executeCommand', 'chaos.waitForCalls', 'isActive', 1)

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toBeVisible()
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
