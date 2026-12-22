import { expect, test } from '@jest/globals'
import { MenuEntryId } from '@lvce-editor/constants'
import { RendererWorker as ParentRpc } from '@lvce-editor/rpc-registry'
import type { SourceControlState } from '../src/parts/SourceControlState/SourceControlState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleActionClick } from '../src/parts/HandleActionClick/HandleActionClick.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as MenuWorker from '../src/parts/MenuWorker/MenuWorker.ts'

test('more actions button opens the source control more actions menu', async () => {
  const commandMap = {
    'Menu.show2': async (): Promise<void> => {},
  }
  using mockRpc = ParentRpc.registerMockRpc(commandMap)
  MenuWorker.set(mockRpc)
  const state: SourceControlState = {
    ...createDefaultState(),
    id: 7,
    width: 300,
    x: 50,
    y: 40,
  }

  const result = await handleActionClick(state, InputName.MoreActions)

  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['Menu.show2', 7, MenuEntryId.SourceControl, 322, 40, { menuId: MenuEntryId.SourceControl, subMenu: 'moreActions' }],
  ])
})
