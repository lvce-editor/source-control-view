import { expect, test } from '@jest/globals'
import { getUnique } from '../src/parts/GetUnique/GetUnique.ts'

test('getUnique - removes duplicates and keeps the first occurrence order', () => {
  expect(getUnique([2, 1, 2, 3, 1])).toEqual([2, 1, 3])
})
