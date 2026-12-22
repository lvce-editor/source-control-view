import { expect, test } from '@jest/globals'
import { normalizeGroups } from '../src/parts/NormalizeGroups/NormalizeGroups.ts'

test('normalizeGroups - keeps valid groups unchanged', (): void => {
  const groups = [{ id: 'working-tree', items: [{ file: 'a.txt', icon: 1, iconTitle: 'Modified', strikeThrough: false }], label: 'Changes' }]
  expect(normalizeGroups('provider', groups)).toStrictEqual(groups)
})

test('normalizeGroups - rejects a result that is not an array', (): void => {
  expect(() => normalizeGroups('provider', null)).toThrow(new TypeError('Source control provider provider returned invalid groups'))
  expect(() => normalizeGroups('provider', { id: 'x' })).toThrow(TypeError)
  expect(() => normalizeGroups('provider', 'groups')).toThrow(TypeError)
})

test('normalizeGroups - skips groups that are not objects or have no id or items', (): void => {
  const groups = [null, 1, 'group', [], { items: [] }, { id: 1, items: [] }, { id: 'no-items' }, { id: 'ok', items: [], label: 'Ok' }]
  expect(normalizeGroups('provider', groups)).toStrictEqual([{ id: 'ok', items: [], label: 'Ok' }])
})

test('normalizeGroups - uses the group id when the label is missing', (): void => {
  expect(normalizeGroups('provider', [{ id: 'changes', items: [] }])).toStrictEqual([{ id: 'changes', items: [], label: 'changes' }])
})

test('normalizeGroups - skips invalid files', (): void => {
  const groups = [{ id: 'g', items: [null, 42, { file: 42 }, { file: '' }, {}, { file: 'ok.txt' }], label: 'G' }]
  expect(normalizeGroups('provider', groups)).toStrictEqual([{ id: 'g', items: [{ file: 'ok.txt' }], label: 'G' }])
})

test('normalizeGroups - drops invalid optional file properties', (): void => {
  const groups = [{ id: 'g', items: [{ file: 'a.txt', icon: { path: 'x' }, iconTitle: 1, strikeThrough: 'yes' }], label: 'G' }]
  expect(normalizeGroups('provider', groups)).toStrictEqual([{ id: 'g', items: [{ file: 'a.txt' }], label: 'G' }])
})
