import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.load-groups-object'

// getGroups returns an object instead of an array: the view reports the invalid provider result instead of a raw JavaScript error.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'getGroups', { type: 'value', value: { id: 'changes', items: [] } })

  // act
  await SourceControl.show()

  // assert
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const message = Locator('.Viewlet.SourceControl > .Message')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(message).toHaveText('Source control provider chaos returned invalid groups')
  await expect(progress).toHaveCount(0)
}
