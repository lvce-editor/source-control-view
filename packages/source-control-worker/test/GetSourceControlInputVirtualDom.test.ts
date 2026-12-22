import { expect, test } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import { getSourceControlInputDom } from '../src/parts/GetSourceControlInputVirtualDom/GetSourceControlInputVirtualDom.ts'

test('getSourceControlInputDom - without input actions or message', () => {
  const dom = getSourceControlInputDom('Message', '')
  expect(dom).toHaveLength(2)
  expect(dom[0]).toStrictEqual({ childCount: 1, className: ClassNames.ViewSourceControlInput, type: VirtualDomElements.Div })
  expect(dom[1]).toStrictEqual(expect.objectContaining({ placeholder: 'Message', type: VirtualDomElements.TextArea }))
})

test('getSourceControlInputDom - with message', () => {
  const dom = getSourceControlInputDom('Message', 'Something failed')
  expect(dom.at(-2)).toStrictEqual({ childCount: 1, className: ClassNames.Message, type: VirtualDomElements.Div })
  expect(dom.at(-1)).toStrictEqual({ text: 'Something failed', type: VirtualDomElements.Text })
})
