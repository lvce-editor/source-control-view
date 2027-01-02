import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.discard-throws'

// When discard fails, the file is still listed and the view stays usable.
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
  await Command.execute('ExtensionHost.executeCommand', 'chaos.configure', 'discard', { message: 'Provider failed to discard', type: 'throw' })

  // act
  let failure: unknown
  try {
    await SourceControl.clickItem({ button: 'Discard', index: 1 })
  } catch (error) {
    failure = error
  }
  if (!(failure instanceof Error) || !failure.message.includes('Provider failed to discard')) {
    throw new Error(`expected the command to fail with Provider failed to discard, got ${String(failure)}`)
  }

  // assert
  await expect(treeItems).toHaveCount(3)
  await expect(firstItem).toHaveText('Changes2')
  await expect(secondItem).toHaveText('a.txt')
  await expect(thirdItem).toHaveText('b.txt')
  await expect(progress).toHaveCount(0)
  await SourceControl.handleInput('still usable')
  await expect(input).toHaveValue('still usable')
}
