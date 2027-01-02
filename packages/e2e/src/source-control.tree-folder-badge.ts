import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.tree-folder-badge'

export const test: Test = async ({ ContextMenu, expect, Extension, FileSystem, Locator, SourceControl, Workspace }) => {
  // arrange
  const uri = import.meta.resolve('../fixtures/sample-source-control-tree-provider')
  await using _extension = await Extension.addWebExtension(uri)
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await SourceControl.show()

  const viewlet = Locator('.Viewlet.SourceControl')
  const treeItems = viewlet.locator('.SourceControlItems .TreeItem')
  const actions = Locator('.SideBarTitleArea')
  const moreActions = actions.locator('[name="MoreActions"]')
  await expect(moreActions).toBeVisible()
  await expect(treeItems).toHaveCount(6)

  // act
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Exercise the actual toolbar event that opens the more actions menu.
  await moreActions.click()
  const viewAsTree = Locator('.Menu .MenuItem', { hasText: 'View As Tree' })
  await expect(viewAsTree).toBeVisible()
  await ContextMenu.selectItem('View As Tree')

  // assert
  await expect(treeItems).toHaveCount(10)
  const changesGroup = treeItems.nth(0)
  const changesGroupBadge = changesGroup.locator('.SourceControlBadge')
  await expect(changesGroupBadge).toHaveText('5')
  const electronFourDirectory = treeItems.nth(1)
  const electronFourLabel = electronFourDirectory.locator('.Label')
  await expect(electronFourLabel).toHaveText('electron-4')
  const electronFourBadge = electronFourDirectory.locator('.SourceControlBadge')
  await expect(electronFourBadge).toHaveCount(0)
  const nestedDirectory = treeItems.nth(4)
  const nestedLabel = nestedDirectory.locator('.Label')
  await expect(nestedLabel).toHaveText('nested')
  const nestedBadge = nestedDirectory.locator('.SourceControlBadge')
  await expect(nestedBadge).toHaveCount(0)
}
