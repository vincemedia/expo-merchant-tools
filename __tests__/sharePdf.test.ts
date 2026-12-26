// sharePdf: the receipt and the statement PDF. expo-file-system's `move` is
// async, so the printed file is moved into place with `moveSync` before the
// share sheet is handed its path; a failed move rejects, and the caller's
// error toast says so.
const mockPrint = jest.fn()
const mockShare = jest.fn()
const mockMoveSync = jest.fn()
const mockMove = jest.fn()

jest.mock('expo-print', () => ({ printToFileAsync: (...a: unknown[]) => mockPrint(...a) }))
jest.mock('expo-sharing', () => ({ shareAsync: (...a: unknown[]) => mockShare(...a) }))
jest.mock('expo-file-system', () => {
  class File {
    uri: string
    name: string
    exists = false
    constructor(...parts: unknown[]) {
      const [dir, name] = parts as [string | { uri: string }, string | undefined]
      this.uri = name ? `${typeof dir === 'string' ? dir : dir.uri}/${name}` : (dir as string)
      this.name = this.uri.split('/').pop() as string
    }
    moveSync(to: { uri: string }) {
      mockMoveSync(this.uri, to.uri)
    }
    // the async one must never be used: the share sheet would race it
    move() {
      mockMove()
      return Promise.resolve()
    }
    delete() {}
  }
  return { File, Paths: { cache: { uri: 'file:///cache' } } }
})

import { sharePdf } from '../src/ui/sharePdf'

beforeEach(() => {
  jest.clearAllMocks()
  mockPrint.mockResolvedValue({ uri: 'file:///cache/Print/abc123.pdf' })
  mockShare.mockResolvedValue(undefined)
})

it('moves the printed file into place before the share sheet is handed its path', async () => {
  await sharePdf('<p>receipt</p>', 'receipt.pdf')
  expect(mockMove).not.toHaveBeenCalled()
  expect(mockMoveSync).toHaveBeenCalledWith('file:///cache/Print/abc123.pdf', 'file:///cache/receipt.pdf')
  expect(mockShare).toHaveBeenCalledTimes(1)
  expect(mockShare.mock.calls[0][0]).toBe('file:///cache/receipt.pdf')
  expect(mockMoveSync.mock.invocationCallOrder[0]).toBeLessThan(mockShare.mock.invocationCallOrder[0])
})

it('rejects when the move fails, and never opens the share sheet', async () => {
  const boom = new Error('Unable to move file')
  mockMoveSync.mockImplementationOnce(() => {
    throw boom
  })
  await expect(sharePdf('<p>receipt</p>', 'receipt.pdf')).rejects.toBe(boom)
  expect(mockShare).not.toHaveBeenCalled()
})
