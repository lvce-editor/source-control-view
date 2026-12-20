import { EventExpression } from '@lvce-editor/constants'
import type { DomEventListener } from '../DomEventListener/DomEventListener.ts'
import * as DomEventListenersFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

export const renderEventListeners = (): readonly DomEventListener[] => {
  return [
    { name: DomEventListenersFunctions.HandleListFocus, params: ['handleListFocus'] },
    { name: DomEventListenersFunctions.HandleListBlur, params: ['handleListBlur'] },
    { name: DomEventListenersFunctions.HandleClickOpenFolder, params: ['handleClickOpenFolder'], preventDefault: true },
    { name: DomEventListenersFunctions.HandleEmptyActionClick, params: ['handleEmptyActionClick', EventExpression.TargetName] },
    { name: DomEventListenersFunctions.HandleInputActionClick, params: ['handleInputActionClick', EventExpression.TargetName] },
    {
      name: DomEventListenersFunctions.HandleWheel,
      params: ['handleWheel', EventExpression.DeltaMode, EventExpression.DeltaY],
      passive: true,
    },
    {
      name: DomEventListenersFunctions.HandleFocus,
      params: ['handleFocus'],
    },
    {
      name: DomEventListenersFunctions.HandleInputBlur,
      params: ['handleInputBlur'],
    },
    {
      name: DomEventListenersFunctions.HandleClickAt,
      params: [
        'handleClickAt',
        EventExpression.ClientX,
        EventExpression.ClientY,
        EventExpression.TargetName,
        EventExpression.ShiftKey,
        'event.currentTarget.dataset.index',
      ],
    },
    {
      name: DomEventListenersFunctions.HandleMouseOverAt,
      params: ['handleMouseOverAt', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleMouseOver,
      params: ['handleMouseOver', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleMouseOutAt,
      params: ['handleMouseOutAt', EventExpression.ClientX, EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleInput,
      params: ['handleInput', EventExpression.TargetValue],
    },
    {
      name: DomEventListenersFunctions.HandleContextMenu,
      params: ['handleContextMenu', EventExpression.Button, EventExpression.ClientX, EventExpression.ClientY],
      preventDefault: true,
    },
    {
      name: DomEventListenersFunctions.HandleWheel,
      params: ['handleWheel', EventExpression.DeltaMode, EventExpression.DeltaY],
      passive: true,
    },
    {
      name: DomEventListenersFunctions.HandleClickAction,
      params: ['handleActionClick', EventExpression.TargetName],
    },
    {
      name: DomEventListenersFunctions.HandleClickSourceControlButton,
      params: ['handleSourceControlButtonClick', EventExpression.TargetName],
    },
    {
      name: DomEventListenersFunctions.HandleScrollBarPointerDown,
      params: ['handleScrollBarClick', EventExpression.ClientY],
      preventDefault: true,
      trackPointerEvents: [DomEventListenersFunctions.HandleScrollBarMove, DomEventListenersFunctions.HandleScrollBarPointerCaptureLost],
    },
    {
      name: DomEventListenersFunctions.HandleScrollBarMove,
      params: ['handleScrollBarMove', EventExpression.ClientY],
    },
    {
      name: DomEventListenersFunctions.HandleScrollBarPointerCaptureLost,
      params: ['handleScrollBarCaptureLost'],
    },
  ]
}
