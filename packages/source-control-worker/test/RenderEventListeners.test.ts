import { expect, test } from '@jest/globals'
import * as DomEventListenerFunctions from '../src/parts/DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderEventListeners } from '../src/parts/RenderEventListeners/RenderEventListeners.ts'

test('renderEventListeners returns correct event listeners', () => {
  const listeners = renderEventListeners()

  expect(listeners).toBeDefined()
})

test('renderEventListeners passes the clicked row data-index to handleClickAt', () => {
  const listeners = renderEventListeners()
  const clickListener = listeners.find((listener) => listener.name === DomEventListenerFunctions.HandleClickAt)
  expect(clickListener?.params).toStrictEqual([
    'handleClickAt',
    'event.clientX',
    'event.clientY',
    'event.target.name',
    'event.shiftKey',
    'event.currentTarget.dataset.index',
  ])
})
