import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getDirectoryKey } from '../src/parts/GetDisplayItemsGroup/GetDisplayItemsGroup.ts'
import { handleClickDirectory } from '../src/parts/HandleClickDirectory/HandleClickDirectory.ts'

test('handleClickDirectory - expands a group', async (): Promise<void> => {
  const result = await handleClickDirectory(createDefaultState(), { groupId: 'changes' })
  expect(result.expandedGroups).toStrictEqual({ changes: true })
})

test('handleClickDirectory - expands a nested directory', async (): Promise<void> => {
  const result = await handleClickDirectory(createDefaultState(), { directory: 'src', groupId: 'changes' })
  expect(result.expandedGroups).toStrictEqual({ [getDirectoryKey('changes', 'src')]: true })
})
