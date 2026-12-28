import { searchSales } from '../src/pos/receipts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { ProtoWallet, PrivateKey } from '@bsv/sdk'
import { sign, type Receipt } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { createMerchant, signature, type Payment } from '@merchant-tools/payments'
import { reconcilePayment, statement, journal, lots, periodSales } from '@merchant-tools/accounting'
import { apply, empty, fresh } from '@merchant-tools/core'
test('terminal bypasses stock and tax but cannot hide a catalogue sale, tip or split', () => {
  const s = apply(
    fresh({ ...fresh().config, included: false, tax: 2000 }),
    'owner',
    'owner',
    { id: 'shift', action: { type: 'open', float: 0 } },
    100
  )
  const basket = {
    ...empty(),
    payment: { locationId: 'cafe', registerReference: '#10482' },
    lines: [{ id: 'custom', name: 'External', qty: 1, price: 1080 }]
  }
  const action = {
    type: 'checkout' as const,
    tender: 'BSV' as const,
    basket,
    cash: 0,
    quote: { rate: 5000, expires: 1000, source: 'lab' },
    invoice: 'inv'
  }
  for (const invalid of [
    { ...action, cash: 10 },
    { ...action, basket: { ...basket, payment: { ...basket.payment, registerReference: '=bad' } } },
    {
      ...action,
      basket: { ...basket, payment: { ...basket.payment, externalOrderId: 'foo', paymentId: randomUUID() } }
    },
    { ...action, basket: { ...basket, tip: 5 } },
    { ...action, basket: { ...basket, lines: [{ ...basket.lines[0], id: 'p0' }] } }
  ])
    assert.throws(() => apply(s, 'owner', 'owner', { id: 'bad', action: invalid }, 110))
  const pending = apply(s, 'owner', 'owner', { id: 'ok', action }, 111)
  const paid = apply(
    pending,
    'owner',
    'owner',
    { id: 'done', action: { type: 'accept', sale: 'ok', txid: 'f'.repeat(64) } },
    120
  )
  assert.equal(searchSales(paid, '#10482', 'Paid', '')[0].payment?.registerReference, '#10482')
  assert.equal(paid.sales[0].tax, 0)
  assert.equal(paid.sales[0].total, 1080)
  assert.equal(paid.sales[0].receiptNo, undefined)
  assert.deepEqual(journal(paid), journal(s))
  assert.equal(lots(paid).length, 0)
  assert.equal(periodSales(paid, 'All sales', '', '').sales.length, 0)
})
test('webhook checks original bytes, timestamp and secret before delivering to the adapter', async () => {
  const secret = randomUUID(),
    client = createMerchant({ url: 'https://shop.invalid', token: randomUUID(), webhookSecret: secret })
  const body = JSON.stringify({
    id: 'event',
    version: 1,
    type: 'payment.accepted',
    payment: { id: 'payment', status: 'accepted' }
  })
  const time = String(Math.floor(Date.now() / 1000)),
    mac = signature(secret, time, body)
  let handled = 0
  client.on('payment.accepted', async () => {
    handled++
  })
  await assert.rejects(client.handleWebhook(body + ' ', time, mac))
  await assert.rejects(client.handleWebhook(body, '1000000000', signature(secret, '1000000000', body)))
  await assert.rejects(client.handleWebhook(body, time, signature(randomUUID(), time, body)))
  assert.equal(handled, 0)
  await client.handleWebhook(body, time, mac)
  assert.equal(handled, 1)
})
test('a provider statement reconciles only against the pinned signed receipt and exact net proceeds', async () => {
  const wallet = new ProtoWallet(PrivateKey.fromRandom())
  const receipt = await sign<Receipt>(wallet, { status: 'accepted', amount: 500, txid: 'b'.repeat(64), invoice: 'inv' })
  const p: Payment = {
    id: 'p',
    amount: 500,
    currency: 'EUR',
    sats: 500,
    mode: 'integrated',
    locationId: 'test',
    network: 'test',
    externalOrderId: 'o',
    status: 'accepted',
    createdAt: 1,
    updatedAt: 2,
    receipt,
    txid: receipt.payload.txid,
    invoice: 'inv'
  }
  const row = {
    reference: 's',
    paymentId: p.id,
    txid: p.txid!,
    gross: 510,
    fee: 15,
    net: 495,
    currency: p.currency,
    at: 3,
    sats: 500
  }
  const reconciled = await reconcilePayment(p, receipt.identityKey, statement([row]))
  assert.equal(reconciled.state, 'converted')
  assert.equal(reconciled.variance, 10)
  await assert.rejects(reconcilePayment(p, receipt.identityKey, statement([{ ...row, net: 510 }])))
  await assert.rejects(reconcilePayment({ ...p, sats: 501 }, receipt.identityKey))
  assert.throws(() => statement([row, row]))
})
