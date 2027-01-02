import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-groups-throws-non-error'

// getGroups throws a value that is not an Error: the view shows a message instead of hanging.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { type: 'throwValue', value: 'repository is locked' })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const message = Locator('.Viewlet.SourceControl > .Message')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(message).toBeVisible()
  await expect(progress).toHaveCount(0)
}
