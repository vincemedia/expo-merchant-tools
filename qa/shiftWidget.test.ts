import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shiftWidget } from '../src/pos/shiftWidget'
import { redirectSystemPath } from '../app/+native-intent'

const paid = { user: 'alice', shift: 'today', total: 1080, paid: true, cash: 280, sats: 12345, invoice: 'private' }
const active = {
  user: 'alice',
  shift: 'today',
  mode: '' as const,
  currency: 'EUR',
  layout: {},
  payment: false,
  queued: false,
  draft: false,
  offline: false,
  sales: [paid, { ...paid, user: 'bob' }, { ...paid, shift: 'previous' }, { ...paid, total: 0 }]
}

test('count a split receipt once, omit unrelated sales, free products and private fields', () => {
  assert.deepEqual(shiftWidget(active), {
    page: 'Counter',
    summary: { headline: '1 payment', detail: 'Shift open', mode: '', action: 'New sale', urgent: false }
  })
  const { summary } = shiftWidget({
    ...active,
    mode: 'Demo',
    layout: { widget: 'Count and total' },
    sales: [...active.sales, { ...paid, paid: false }, { ...paid, total: 100 }]
  })
  assert.deepEqual(summary, {
    headline: '€11.80',
    detail: '2 payments',
    mode: 'Demo',
    action: 'Check payment',
    urgent: true
  })
})

test('prioritise unfinished work and preserve the active screen', () => {
  const waiting = { ...active, draft: true, sales: [{ ...paid, paid: false }] }
  assert.equal(shiftWidget(waiting).page, 'Payments')
  assert.equal(shiftWidget({ ...waiting, queued: true }).page, 'Queue')
  assert.equal(shiftWidget({ ...waiting, queued: true, payment: true }).page, 'Payment')
  assert.equal(shiftWidget({ ...active, current: 'Receipt' }).page, 'Receipt')
  assert.equal(shiftWidget({ ...active, current: 'Checkout' }).page, 'Checkout')
  assert.equal(shiftWidget({ ...active, queued: true, offline: true }).summary?.action, 'Saved cash')
  assert.equal(shiftWidget({ ...active, sales: [{ ...paid, user: 'bob', paid: false }] }).page, 'Counter')
})

test('locking, hiding the summary and closing a shift remove previous totals', () => {
  assert.equal(shiftWidget({ ...active, user: '' }).summary, null)
  assert.equal(shiftWidget({ ...active, layout: { widget: 'Shortcut only' } }).summary, null)
  const closed = shiftWidget({ ...active, shift: undefined, layout: { widget: 'Count and total' } })
  assert.equal(closed.page, 'Shift')
  assert.equal(closed.summary?.headline, 'No open shift')
})

test('respect drafts and terminal modes, and label testnet', () => {
  assert.equal(shiftWidget({ ...active, mode: 'Test' }).summary?.mode, 'Test')
  assert.equal(shiftWidget({ ...active, layout: { mode: 'Payment terminal' } }).summary?.action, 'Take payment')
  assert.equal(shiftWidget({ ...active, layout: { mode: 'Integrated checkout' } }).summary?.action, 'View orders')
  assert.equal(
    shiftWidget({ ...active, draft: true, layout: { mode: 'Integrated checkout' } }).summary?.action,
    'Resume sale'
  )
})

test('open the normal root on cold start and leave the mounted till intact for warm taps', () => {
  const path = 'merchanttools:///?widget=shift'
  assert.equal(redirectSystemPath({ path, initial: true }), '/')
  assert.equal(redirectSystemPath({ path, initial: false }), null)
  assert.equal(redirectSystemPath({ path: '/example', initial: false }), '/example')
})
