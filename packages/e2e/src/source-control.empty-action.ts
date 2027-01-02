import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.empty-action'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-empty-action'))
  await Workspace.setUri(await FileSystem.getTmpDir({ scheme: 'memfs' }))
  await SourceControl.show()

  const button = Locator('.Viewlet.SourceControl button[name="sampleSourceControl.initialize"]')
  await expect(button).toHaveText('Initialize Repository')
  // The DOM click verifies that the rendered button dispatches its contributed command.
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated
  await button.click()

  await expect(button).toHaveCount(0)
  const input = Locator('.Viewlet.SourceControl .InputBox')
  await expect(input).toBeVisible()
}
