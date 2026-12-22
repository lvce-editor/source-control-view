import { test, expect } from '@jest/globals'
import { RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import * as GetTextHeight from '../src/parts/GetTextHeight/GetTextHeight.ts'

test('getTextHeight - measures through text measurement worker without renderer RPC', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({})
  const commandMap = {
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 60,
  }
  using mockRpc = TextMeasurementWorker.registerMockRpc(commandMap)

  const result = await GetTextHeight.getTextHeight('test input', 200, 'Arial', 14, 400, 0, 30, 2)

  expect(result).toBe(64)
  expect(rendererRpc.invocations).toStrictEqual([])
  expect(mockRpc.invocations).toStrictEqual([['TextMeasurement.measureTextBlockHeight', 'test input', 'Arial', 14, '30px', 200]])
})

test.each([
  { expected: 90, input: 'line1\nline2\nline3', lineHeight: 30 },
  { expected: 25, input: 'single line', lineHeight: 25 },
  { expected: 80, input: 'line1\nline2\nline3\nline4', lineHeight: 20 },
])(
  'getTextHeight - uses line count when the RPC fails ($lineHeight px)',
  async ({ expected, input, lineHeight }: Readonly<{ expected: number; input: string; lineHeight: number }>) => {
    using _rpc = TextMeasurementWorker.registerMockRpc({
      'TextMeasurement.measureTextBlockHeight': (): Promise<number> => {
        throw new Error('RPC error')
      },
    })

    expect(await GetTextHeight.getTextHeight(input, 200, 'Arial', 14, 400, 0, lineHeight, 0)).toBe(expected)
  },
)

test('getTextHeight - handles empty input', async () => {
  const commandMap = {
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 60,
  }
  using mockRpc = TextMeasurementWorker.registerMockRpc(commandMap)

  const result = await GetTextHeight.getTextHeight('', 200, 'Arial', 14, 400, 0, 30, 0)

  expect(mockRpc.invocations).toStrictEqual([])
  expect(result).toBe(30) // empty string returns lineHeight + inputPadding * 2
})

test('getTextHeight - calls RPC with correct parameters', async () => {
  const commandMap = {
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 50,
  }
  using mockRpc = TextMeasurementWorker.registerMockRpc(commandMap)

  await GetTextHeight.getTextHeight('test input', 200, 'Arial', 14, 400, 0, 30, 0)

  expect(mockRpc.invocations).toStrictEqual([['TextMeasurement.measureTextBlockHeight', 'test input', 'Arial', 14, '30px', 200]])
})

test('getTextHeight - returns height from RPC call (line 21)', async (): Promise<void> => {
  const commandMap = {
    'TextMeasurement.measureTextBlockHeight': async (): Promise<number> => 75,
  }
  using mockRpc = TextMeasurementWorker.registerMockRpc(commandMap)

  const result = await GetTextHeight.getTextHeight('test input', 200, 'Arial', 14, 400, 0, 30, 0)

  expect(result).toBe(75)
  expect(mockRpc.invocations).toHaveLength(1)
  expect(mockRpc.invocations[0][0]).toBe('TextMeasurement.measureTextBlockHeight')
  expect(mockRpc.invocations[0][1]).toBe('test input')
  expect(mockRpc.invocations[0][2]).toBe('Arial')
  expect(mockRpc.invocations[0][3]).toBe(14)
  expect(mockRpc.invocations[0][4]).toBe('30px')
  expect(mockRpc.invocations[0][5]).toBe(200)
})
