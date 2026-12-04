import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SourceControlState } from '../SourceControlState/SourceControlState.ts'
import * as InputName from '../InputName/InputName.ts'

export const renderValue = (oldState: SourceControlState, newState: SourceControlState): RenderCommand => {
  const { id, inputValue } = newState
  return [ViewletCommand.SetValueByName, id, InputName.SourceControlInput, inputValue]
}
