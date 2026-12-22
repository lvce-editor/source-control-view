import { test, expect } from '@jest/globals'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetSourceControlHeaderVirtualDom from '../src/parts/GetSourceControlHeaderVirtualDom/GetSourceControlHeaderVirtualDom.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as ViewletSourceControlStrings from '../src/parts/SourceControlStrings/SourceControlStrings.ts'

test('getSourceControlHeaderVirtualDom', () => {
  const inputPlaceholder = 'Test placeholder'
  const result = GetSourceControlHeaderVirtualDom.getSourceControlHeaderVirtualDom(inputPlaceholder, '')
  expect(result).toStrictEqual([
    {
      childCount: 1,
      className: ClassNames.SourceControlHeader,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.ViewSourceControlInput,
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: ViewletSourceControlStrings.sourceControlInput(),
      autocapitalize: 'off',
      autocorrect: 'off',
      childCount: 0,
      className: 'InputBox MultilineInputBox',
      name: InputName.SourceControlInput,
      onBlur: DomEventListenerFunctions.HandleInputBlur,
      onFocus: DomEventListenerFunctions.HandleFocus,
      onInput: DomEventListenerFunctions.HandleInput,
      placeholder: inputPlaceholder,
      spellcheck: false,
      type: VirtualDomElements.TextArea,
    },
  ])
})

test('getSourceControlHeaderVirtualDom - with input message', () => {
  const inputPlaceholder = 'Test placeholder'
  const inputMessage = 'Failed to generate commit message: test error'
  const result = GetSourceControlHeaderVirtualDom.getSourceControlHeaderVirtualDom(inputPlaceholder, inputMessage)
  expect(result).toStrictEqual([
    {
      childCount: 2,
      className: ClassNames.SourceControlHeader,
      type: VirtualDomElements.Div,
    },
    {
      childCount: 1,
      className: ClassNames.ViewSourceControlInput,
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: ViewletSourceControlStrings.sourceControlInput(),
      autocapitalize: 'off',
      autocorrect: 'off',
      childCount: 0,
      className: 'InputBox MultilineInputBox',
      name: InputName.SourceControlInput,
      onBlur: DomEventListenerFunctions.HandleInputBlur,
      onFocus: DomEventListenerFunctions.HandleFocus,
      onInput: DomEventListenerFunctions.HandleInput,
      placeholder: inputPlaceholder,
      spellcheck: false,
      type: VirtualDomElements.TextArea,
    },
    {
      childCount: 1,
      className: ClassNames.Message,
      type: VirtualDomElements.Div,
    },
    {
      text: inputMessage,
      type: VirtualDomElements.Text,
    },
  ])
})
