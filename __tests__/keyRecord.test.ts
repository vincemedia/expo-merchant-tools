import { checkAgainstRecord, contactForHandle } from '../src/contacts/keyRecord'

const KEY_A = '02' + 'aa'.repeat(32)
const KEY_B = '02' + 'bb'.repeat(32)
const PAYMAIL = 'rosa@bitcoinsv.com'

const pinsOf = (value: string | null = null) => ({ get: jest.fn(async () => value) })

describe('checkAgainstRecord', () => {
  it('ok when nothing is recorded', async () => {
    const r = await checkAgainstRecord({ pins: pinsOf(null), contacts: [] }, { paymail: PAYMAIL, chosenKey: KEY_A })
    expect(r).toEqual({ kind: 'ok' })
  })

  it('ok when the pin equals the chosen key', async () => {
    const r = await checkAgainstRecord(
      { pins: pinsOf(KEY_A.toUpperCase()), contacts: [] },
      { paymail: PAYMAIL, chosenKey: KEY_A }
    )
    expect(r).toEqual({ kind: 'ok' })
  })

  it('changed when the pin differs', async () => {
    const r = await checkAgainstRecord({ pins: pinsOf(KEY_B), contacts: [] }, { paymail: PAYMAIL, chosenKey: KEY_A })
    expect(r).toEqual({ kind: 'changed', recordedKey: KEY_B })
  })

  it('changed when only a contact for that handle holds another key', async () => {
    const contacts = [{ identityKey: KEY_B, cachedHandle: 'Rosa@bitcoinsv.com' }]
    const r = await checkAgainstRecord({ pins: pinsOf(null), contacts }, { paymail: PAYMAIL, chosenKey: KEY_A })
    expect(r).toEqual({ kind: 'changed', recordedKey: KEY_B })
  })

  it('changed when the pin matches but a contact for that handle holds another key', async () => {
    const contacts = [{ identityKey: KEY_B, cachedHandle: PAYMAIL }]
    const r = await checkAgainstRecord({ pins: pinsOf(KEY_A), contacts }, { paymail: PAYMAIL, chosenKey: KEY_A })
    expect(r).toEqual({ kind: 'changed', recordedKey: KEY_B })
  })

  it('changed when changedFrom differs, before anything is read', async () => {
    const pins = pinsOf(KEY_A)
    const r = await checkAgainstRecord(
      { pins, contacts: null },
      { paymail: PAYMAIL, chosenKey: KEY_A, changedFrom: KEY_B }
    )
    expect(r).toEqual({ kind: 'changed', recordedKey: KEY_B })
    expect(pins.get).not.toHaveBeenCalled()
  })

  it('unverified when contacts are not loaded', async () => {
    const r = await checkAgainstRecord({ pins: pinsOf(null), contacts: null }, { paymail: PAYMAIL, chosenKey: KEY_A })
    expect(r).toEqual({ kind: 'unverified' })
  })

  it('unverified when the pin store throws', async () => {
    const pins = { get: jest.fn(async () => Promise.reject(new Error('x'))) }
    const r = await checkAgainstRecord({ pins, contacts: [] }, { paymail: PAYMAIL, chosenKey: KEY_A })
    expect(r).toEqual({ kind: 'unverified' })
  })

  it('reads both the paymail as given and its lower-case form', async () => {
    const pins = pinsOf(null)
    await checkAgainstRecord({ pins, contacts: [] }, { paymail: 'Rosa@bitcoinsv.com', chosenKey: KEY_A })
    expect(pins.get).toHaveBeenCalledWith('Rosa@bitcoinsv.com')
    expect(pins.get).toHaveBeenCalledWith('rosa@bitcoinsv.com')
  })
})

describe('contactForHandle', () => {
  it('finds the contact that holds the handle under another key', () => {
    const c = { identityKey: KEY_B.toUpperCase(), cachedHandle: 'ROSA@bitcoinsv.com' }
    expect(contactForHandle([c], PAYMAIL, KEY_A)).toBe(c)
  })

  it('ignores a contact that holds the chosen key', () => {
    expect(
      contactForHandle([{ identityKey: KEY_A.toUpperCase(), cachedHandle: PAYMAIL }], PAYMAIL, KEY_A)
    ).toBeUndefined()
  })

  it('ignores a contact for another handle', () => {
    expect(
      contactForHandle([{ identityKey: KEY_B, cachedHandle: 'other@bitcoinsv.com' }], PAYMAIL, KEY_A)
    ).toBeUndefined()
  })

  it('returns undefined for null', () => {
    expect(contactForHandle(null, PAYMAIL, KEY_A)).toBeUndefined()
  })
})
