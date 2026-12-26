// A payment's receipt (src/activity/receipt.ts): what it says, what it
// refuses to claim, and that everything identifying someone is written out
// whole — a receipt is read away from the phone, by people and by software
// that will not accept "02ab…9f8e".
import { receiptFileName, receiptHtml, receiptNumber } from '../src/activity/receipt'

const KEY = `02${'ab3f91c7'.repeat(8)}`
const MINE = `02${'c4d9f1a7'.repeat(8)}`
const ADDRESS = '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2'
const TXID = 'aa'.repeat(32)

const tx = {
  id: TXID,
  txid: TXID,
  incoming: false,
  sats: -10023,
  title: 'iPhone',
  note: '<script>alert(1)</script> Coffee',
  counterparty: null,
  status: { tone: 'settled' },
  statusText: 'Confirmed',
  pending: false,
  createdAt: '2026-10-10T14:57:00Z',
  rawStatus: 'completed',
  labels: []
} as never

const to = (cp: unknown, over: object = {}) => ({ ...(tx as object), counterparty: cp, ...over }) as never
const KEYED = to({ kind: 'identityKey', value: KEY })
const EN = { locale: 'en-US' } as const
const RATE = { at: '2026-10-10T15:00:00Z', usdPerBsv: 38.21, currency: 'USD', perBsv: 38.21 }

describe('a payment’s receipt', () => {
  it('says which way it went, how much, what for and its transaction', () => {
    const html = receiptHtml(tx, { ...EN, explorer: 'https://test.whatsonchain.com/tx/aa' })
    expect(html).toContain('Payment sent')
    expect(html).toContain('−0.00010023 BSV')
    expect(html).toContain('Coffee')
    expect(html).toContain(TXID)
  })

  it('carries a number short enough to quote', () => {
    expect(receiptNumber(tx)).toBe('R-261010-AAAAAA')
    expect(receiptHtml(tx, EN)).toContain('R-261010-AAAAAA')
  })

  it('names where it stands: the status, as the app words it', () => {
    expect(receiptHtml(tx, EN)).toContain('>Confirmed<')
    expect(receiptHtml({ ...(tx as object), pending: true, statusText: 'Sending', status: { tone: 'inflight' } } as never, EN)).toContain(
      'chip wait'
    )
  })

  it('never lets a note write into the page', () => {
    expect(receiptHtml(tx)).not.toContain('<script>')
    expect(receiptHtml(tx)).toContain('&lt;script&gt;')
  })

  it('is named for its day and transaction', () => {
    expect(receiptFileName(tx)).toBe('bitcoinsv-receipt-2026-10-10-aaaaaaaa.pdf')
  })
})

describe('who was on each side', () => {
  it('puts this wallet on the paying side and them on the other, both in full', () => {
    const html = receiptHtml(KEYED, { ...EN, who: 'Ana Silva', mine: { name: '@vincent', identityKey: MINE } })
    expect(html).toContain('Paid from')
    expect(html).toContain('@vincent')
    expect(html).toContain(MINE)
    expect(html).toContain('Paid to')
    expect(html).toContain('Ana Silva')
    expect(html).toContain(KEY)
  })

  it('turns the sides around for a payment that came in', () => {
    const html = receiptHtml(to({ kind: 'identityKey', value: KEY }, { incoming: true, sats: 400000 }), {
      ...EN,
      mine: { name: '@vincent', identityKey: MINE }
    })
    expect(html).toContain('Received from')
    expect(html).toContain('Received into')
    expect(html.indexOf(KEY)).toBeLessThan(html.indexOf(MINE))
  })

  it('writes an address out whole, never the shortened form a row uses', () => {
    const html = receiptHtml(to({ kind: 'address', value: ADDRESS }), EN)
    expect(html).toContain(ADDRESS)
    expect(html).not.toContain('…')
  })

  it('gives the key a row of its own where nothing else names them', () => {
    expect(receiptHtml(KEYED, EN)).toContain('<td>To identity key</td>')
    expect(receiptHtml(to({ kind: 'address', value: ADDRESS }, { incoming: true }), EN)).toContain('<td>From address</td>')
  })

  it('leaves a txid out of it: the transaction already has its own row', () => {
    const html = receiptHtml(to({ kind: 'txid', value: TXID }), EN)
    expect(html).not.toContain('To identity key')
    expect(html).not.toContain('To address')
  })
})

describe('what it was worth', () => {
  it('converts only at a rate it can date', () => {
    const html = receiptHtml(tx, { ...EN, rate: RATE })
    expect(html).toContain('1 BSV = $38.21 on October 10, 2026')
    expect(html).not.toContain('today')
  })

  it('says so when the rate is today’s and not the payment’s', () => {
    const html = receiptHtml(tx, { ...EN, rate: RATE, rateIsToday: true })
    expect(html).toContain('at today')
    expect(html).not.toContain('on October 10, 2026 ·')
  })

  it('says nothing about money without a rate', () => {
    const html = receiptHtml(tx, EN)
    expect(html).not.toContain('≈')
    expect(html).not.toContain('conversion at the rate')
  })
})

describe('which money it leads with', () => {
  it('leads with the money where that is what was asked for, bitcoin under it', () => {
    const html = receiptHtml(tx, { ...EN, rate: RATE, amounts: 'fiat' })
    // 10,023 satoshis of a BSV worth $38.21
    expect(html).toContain('−$0.0038')
    expect(html).toContain('0.00010023 BSV · 1 BSV = $38.21 on October 10, 2026')
  })

  it('falls back to bitcoin where there is no rate to lead with', () => {
    const html = receiptHtml(tx, { ...EN, amounts: 'fiat' })
    expect(html).toContain('−0.00010023 BSV')
    expect(html).not.toContain('$')
  })

  it('leaves a token’s own unit alone, which is already the money it stands for', () => {
    const token = { ...(tx as object), token: { figure: '12.50', unit: 'USDsv', assetId: 'x' } } as never
    expect(receiptHtml(token, { ...EN, rate: RATE, amounts: 'fiat' })).toContain('−12.50 USDsv')
  })

  it('writes the fee both ways when money leads', () => {
    expect(receiptHtml(tx, { ...EN, rate: RATE, amounts: 'fiat', fee: 212 })).toContain('0.00000212 BSV')
    expect(receiptHtml(tx, { ...EN, rate: RATE, amounts: 'fiat', fee: 212 })).toContain('<td>Network fee</td><td>$0.0001 ·')
  })
})

describe('what the network charged', () => {
  it('prints the fee beside the amount, never subtracted from it', () => {
    const html = receiptHtml(tx, { ...EN, fee: 212 })
    expect(html).toContain('<td>Network fee</td><td>0.00000212 BSV</td>')
    expect(html).toContain('the network fee beside it')
  })

  it('says nothing where the wallet cannot know it', () => {
    const html = receiptHtml(tx, EN)
    expect(html).not.toContain('Network fee')
    expect(html).toContain('The amount is the change in this wallet’s balance.')
  })
})

describe('checking it against the blockchain', () => {
  it('shows the link and its code, where there is a transaction to point at', () => {
    const html = receiptHtml(tx, { ...EN, explorer: 'https://whatsonchain.com/tx/aa', explorerQr: '<svg id="qr"></svg>' })
    expect(html).toContain('Verify this payment on the blockchain')
    expect(html).toContain('<svg id="qr">')
    expect(html).toContain('https://whatsonchain.com/tx/aa')
  })

  it('offers neither for a payment with no transaction yet', () => {
    const html = receiptHtml({ ...(tx as object), txid: undefined } as never, EN)
    expect(html).not.toContain('Verify this payment')
    expect(html).not.toContain('Transaction ID')
  })
})

describe('a receipt in satoshis', () => {
  it('spells the amount out in full, because a receipt is a record', () => {
    const html = receiptHtml({ ...(tx as object), sats: -1_234_567 } as never, { ...EN, denomination: 'sats' })
    expect(html).toContain('1,234,567 sats')
    // never the shortened form a list would use
    expect(html).not.toContain('1.23M')
  })

  it('writes the fee the same way', () => {
    expect(receiptHtml(tx, { ...EN, denomination: 'sats', fee: 212 })).toContain('<td>Network fee</td><td>212 sats</td>')
  })

  it('stays in BSV when that is the denomination, and by default', () => {
    expect(receiptHtml(tx, { ...EN, denomination: 'bsv' })).toContain('BSV')
    expect(receiptHtml(tx, EN)).toContain('BSV')
  })

  it('leaves a token alone, which has its own unit', () => {
    const token = { ...(tx as object), token: { figure: '12.50', unit: 'USDsv', assetId: 'x' } } as never
    expect(receiptHtml(token, { ...EN, denomination: 'sats' })).toContain('12.50 USDsv')
  })
})
