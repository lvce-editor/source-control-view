import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { openDiffEditor } from '../src/parts/OpenDiffEditor/OpenDiffEditor.ts'
import { withRendererApplicationRouting } from './test-util/WithApplicationRouting.ts'

test.each([100, 240, 799, 800, 1600])('openDiffEditor opens a diff uri regardless of the source control view width %i', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor('original content', '/workspace/file.ts', '')

  expect(rpc.invocations).toEqual([['Application.execute', '', 'Main.openUri', { uri: 'diff://data://original content<->/workspace/file.ts' }]])
})

test('openDiffEditor targets the originating application', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Application.execute': async (): Promise<void> => {},
    }),
  )

  await openDiffEditor('', '/workspace/new.ts', 'preview-1')

  expect(rpc.invocations).toEqual([['Application.execute', 'preview-1', 'Main.openUri', { uri: 'diff://data://<->/workspace/new.ts' }]])
})

test('openDiffEditor propagates editor failures', async (): Promise<void> => {
  using rpc = RendererWorker.registerMockRpc(
    withRendererApplicationRouting({
      'Main.openUri': async (): Promise<never> => {
        throw new Error('editor unavailable')
      },
    }),
  )

  await expect(openDiffEditor('before', '/workspace/file.ts', '')).rejects.toThrow('editor unavailable')
  expect(rpc.invocations).toHaveLength(1)
})
