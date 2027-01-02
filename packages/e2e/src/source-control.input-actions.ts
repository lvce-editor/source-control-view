import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.input-actions'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-provider'))
  await using _extension2 = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-input-actions'))
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await SourceControl.show()
  const input = Locator('.SourceControl textarea')
  const action = Locator('.ViewSourceControlInput button[title="Suggest Message"]')
  await expect(action).toBeVisible()
  const actionIcon = action.locator('.MaskIconDebugAlt2')
  await expect(actionIcon).toBeVisible()
  await SourceControl.handleInput('My change')
  await expect(input).toHaveValue('My change')

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the contributed button event reaches its extension command.
  await action.click()

  // assert
  await expect(input).toHaveValue('Suggested: My change')
}
