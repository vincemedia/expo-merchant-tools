// Who the Contacts empty state offers: the newest sender with no contact yet,
// and the newest sender who has one but isn't starred
// (src/contacts/lastCounterparty.ts).
import { lastReceivedFrom } from '../src/contacts/lastCounterparty'

const KEY_A = '02' + 'aa'.repeat(32)
const KEY_B = '02' + 'bb'.repeat(32)
const KEY_C = '02' + 'cc'.repeat(32)
const from = (key: string) => ({ incoming: true, counterparty: { kind: 'identityKey', value: key } })
const to = (key: string) => ({ incoming: false, counterparty: { kind: 'identityKey', value: key } })
const saved = (key: string, name: string, favourite = false) => ({ identityKey: key, name, favourite })
const none = () => undefined

it('offers the newest sender with no contact of their own', () => {
  expect(lastReceivedFrom([from(KEY_A), from(KEY_B)], none).unsaved).toBe(KEY_A)
})

it('skips senders already saved, and offers the newest that is not', () => {
  const book = new Map([[KEY_A.toLowerCase(), saved(KEY_A, 'Rosa')]])
  expect(lastReceivedFrom([from(KEY_A), from(KEY_B)], k => book.get(k)).unsaved).toBe(KEY_B)
})

it('finds the contact by the lower-case key', () => {
  const contactFor = jest.fn(() => saved(KEY_A, 'Rosa'))
  lastReceivedFrom([from(KEY_A.toUpperCase())], contactFor)
  expect(contactFor).toHaveBeenCalledWith(KEY_A.toLowerCase())
})

it('offers the newest saved sender who is not starred, for Favourites', () => {
  const book = new Map([
    [KEY_A.toLowerCase(), saved(KEY_A, 'Rosa', true)],
    [KEY_B.toLowerCase(), saved(KEY_B, 'Sam Vimes')]
  ])
  const found = lastReceivedFrom([from(KEY_A), from(KEY_B)], k => book.get(k))
  expect(found.unstarred?.name).toBe('Sam Vimes')
  expect(found.unsaved).toBeUndefined()
})

it('offers both at once when the recent senders differ', () => {
  const book = new Map([[KEY_B.toLowerCase(), saved(KEY_B, 'Sam')]])
  const found = lastReceivedFrom([from(KEY_A), from(KEY_B)], k => book.get(k))
  expect(found.unsaved).toBe(KEY_A)
  expect(found.unstarred?.name).toBe('Sam')
})

it('counts payments in, not payments out', () => {
  expect(lastReceivedFrom([to(KEY_A), from(KEY_B)], none).unsaved).toBe(KEY_B)
})

it('skips a sender there is no key to save', () => {
  const rows = [{ incoming: true, counterparty: { kind: 'address', value: '1abc' } }, { incoming: true, counterparty: null }, from(KEY_C)]
  expect(lastReceivedFrom(rows, none).unsaved).toBe(KEY_C)
})

it('offers nobody from an empty page, or payments out only', () => {
  expect(lastReceivedFrom([], none)).toEqual({})
  expect(lastReceivedFrom([to(KEY_A)], none)).toEqual({})
})

it('offers nobody when every recent sender is saved and starred', () => {
  const book = new Map([[KEY_A.toLowerCase(), saved(KEY_A, 'Rosa', true)]])
  expect(lastReceivedFrom([from(KEY_A)], k => book.get(k))).toEqual({})
})
