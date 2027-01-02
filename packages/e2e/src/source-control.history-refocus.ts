import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'source-control.history-refocus'

export const test: Test = async ({ Command, expect, Extension, FileSystem, KeyBoard, Locator, Main, SourceControl, Workspace }) => {
  await using _extension = await Extension.addWebExtension(import.meta.resolve('../fixtures/sample-source-control-provider'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.css`, 'content')
  await Workspace.setUri(tmpDir)
  await SourceControl.show({ waitUntilReady: true })
  await SourceControl.clickItem({ button: 'Stage', index: 1 })

  const input = Locator('.SourceControl textarea.InputBox')
  const editor = Locator('[name="editor"]')
  await SourceControl.handleInput('first message')
  await SourceControl.acceptInput()
  await SourceControl.handleInput('second message')
  await SourceControl.acceptInput()
  await expect(input).toHaveValue('')

  // Focus the input, move focus to the editor, then return to the input.
  await Command.execute('Source Control.focus')
  await expect(input).toBeFocused()
  await Main.openUri(`${tmpDir}/test.css`)
  await Command.execute('Main.focus')
  await expect(editor).toBeFocused()
  await Command.execute('Source Control.focus')
  await expect(input).toBeFocused()
  // Allow the focus context to reach the renderer before pressing a key.
  // eslint-disable-next-line e2e/no-timeouts -- The keybinding focus context is not observable from the test api, and a repeated key press would move through the history.
  await new Promise((resolve) => setTimeout(resolve, 500))

  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('second message')
  await KeyBoard.press('ArrowUp')
  await expect(input).toHaveValue('first message')
  await KeyBoard.press('ArrowDown')
  await expect(input).toHaveValue('second message')
  await KeyBoard.press('ArrowDown')
  await expect(input).toHaveValue('')
}
