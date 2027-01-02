import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.unstage-throws'

// When unstage fails, the file stays staged and the view stays usable.
export const test: Test = async ({ Command, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-chaos'))
  await Workspace.setUri(await FileSystem.getTmpDir())
  await Command.execute('ExtensionHost.executeCommand', 'chaos.setFiles', ['b.txt'], ['a.txt'])
  await SourceControl.show()
  const sourceControlView = Locator('.Viewlet.SourceControl')
  const treeItems = Locator('.SourceControlItems .TreeItem')
  const input = Locator('.SourceControl .InputBox')
  await expect(sourceControlView).toHaveAttribute('aria-busy', 'false')
  await expect(treeItems).toHaveCount(4)
  const firstItem = treeItems.nth(0)
  await expect(firstItem).toHaveText('Staged Changes1')
  const secondItem = treeItems.nth(1)
  await expect(secondItem).toHaveText('a.txt')
  const thirdItem = treeItems.nth(2)
  await expect(thirdItem).toHaveText('Changes1')
  const fourthItem = treeItems.nth(3)
  await expect(fourthItem).toHaveText('b.txt')
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'unstage', { message: 'Provider failed to unstage', type: 'throw' })

  // act
  let failure: unknown
  try {
    await SourceControl.clickItem({ button: 'Unstage', index: 1 })
  } catch (error) {
    failure = error
  }
  if (!(failure instanceof Error) || !failure.message.includes('Provider failed to unstage')) {
    throw new Error(`expected the command to fail with Provider failed to unstage, got ${String(failure)}`)
  }

  // assert
  await expect(treeItems).toHaveCount(4)
  await expect(firstItem).toHaveText('Staged Changes1')
  await expect(secondItem).toHaveText('a.txt')
  await expect(thirdItem).toHaveText('Changes1')
  await expect(fourthItem).toHaveText('b.txt')
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
