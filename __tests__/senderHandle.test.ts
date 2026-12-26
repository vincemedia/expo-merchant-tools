// Which received payments ask the registry for the sender's handle
// (src/activity/senderHandle.ts).
import { senderLookupKey } from '../src/activity/senderHandle'

const KEY = '02' + 'AA'.repeat(32)
const incoming = { incoming: true, counterparty: { kind: 'identityKey', value: KEY } }
const none = () => undefined

it('looks up a sender who is not a contact', () => {
  expect(senderLookupKey(incoming, none)).toBe(KEY)
})

it('looks up a contact saved with no handle', () => {
  expect(senderLookupKey(incoming, () => ({ cachedHandle: null }))).toBe(KEY)
  expect(senderLookupKey(incoming, () => ({ cachedHandle: '' }))).toBe(KEY)
  expect(senderLookupKey(incoming, () => ({}))).toBe(KEY)
})

it('finds the contact by the lower-case key', () => {
  const contactFor = jest.fn(() => ({ cachedHandle: 'rosa@bitcoinsv.com' }))
  expect(senderLookupKey(incoming, contactFor)).toBeUndefined()
  expect(contactFor).toHaveBeenCalledWith(KEY.toLowerCase())
})

it('asks nothing for a sent payment, an address, or no payment', () => {
  expect(senderLookupKey({ ...incoming, incoming: false }, none)).toBeUndefined()
  expect(senderLookupKey({ incoming: true, counterparty: { kind: 'address', value: '1abc' } }, none)).toBeUndefined()
  expect(senderLookupKey(undefined, none)).toBeUndefined()
})

it('asks nothing for a payment from the anyone key', () => {
  expect(senderLookupKey({ incoming: true, counterparty: { kind: 'txid', value: 'aa'.repeat(32) } }, none)).toBeUndefined()
})
