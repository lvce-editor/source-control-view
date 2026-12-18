import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.open-head-deleted'

export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-provider')
  await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/deleted.css`, 'deleted')
  await Workspace.setUri(tmpDir)
  await SourceControl.show()
  await new Promise((resolve) => setTimeout(resolve, 2000))
  const deletedLabel = Locator('.SourceControlItems .TreeItem').nth(1).locator('.Label.StrikeThrough')
  await expect(deletedLabel).toHaveCount(1)

  // act
  await Command.execute('Source Control.openFileHead', `${tmpDir}/deleted.css`)

  // assert
  const notification = Locator('.Notification')
  const message = Locator('.NotificationMessage')
  await expect(notification).toBeVisible()
  await expect(message).toHaveText('HEAD version of "deleted.css" is not available.')
}
