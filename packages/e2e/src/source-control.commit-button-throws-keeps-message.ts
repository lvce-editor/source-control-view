import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.commit-button-throws-keeps-message'

// A failing commit button command keeps the commit message.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await SourceControl.show()
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const progress = Locator('.Viewlet.SourceControl > .ProgressContainer')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(3)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Changes2')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('b.txt')
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'commit', { message: 'Commit command failed', type: 'throw' })
  await SourceControl.handleInput('my commit')

  // act
  let failure: unknown
  try {
    await Command.execute('Source Control.handleSourceControlButtonClick', 'Commit')
  } catch (error) {
    failure = error
  }
  if (!(failure instanceof Error) || !failure.message.includes('Commit command failed')) {
    throw new Error(`expected the command to fail with Commit command failed, got ${String(failure)}`)
  }

  // assert
  await expect(input).toHaveValue('my commit')
  await expect(treeItems).toHaveCount(3)
  await expect(firstItem).toHaveText('Changes2')
  await expect(secondItem).toHaveText('a.txt')
  await expect(thirdItem).toHaveText('b.txt')
  await expect(progress).toHaveCount(0)
}
