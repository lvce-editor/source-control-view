import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getFinalDeltaY } from '../src/parts/GetFinalDeltaY/GetFinalDeltaY.ts'

test('createDefaultState - item height matches rendered tree item height', () => {
  // the host renders .TreeItem with height: 22px, so the model must use the same pitch
  expect(createDefaultState().itemHeight).toBe(22)
})

test('createDefaultState - final delta y puts the last item flush with the list bottom', () => {
  const { itemHeight } = createDefaultState()
  const listHeight = 574
  const itemsLength = 101
  const finalDeltaY = getFinalDeltaY(listHeight, itemHeight, itemsLength)
  expect(itemsLength * itemHeight - finalDeltaY).toBe(listHeight)
})
