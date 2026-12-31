import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { sats } from '../src/pos/sats'
import type { PaymentEvent, Order } from '../packages/payments'

const scenarios = { paid: 'Happy path', lost: 'Lost reply', conflict: 'Conflicting transaction' }
type Scenario = keyof typeof scenarios
type Stage = 'draft' | 'issued' | 'recover' | 'hold' | 'accepted' | 'cancelled' | 'replayed'
const hints: Record<Stage, string> = {
  draft: 'The shop calculates the total on its server. The buyer only gets a private link.',
  issued: 'The server has a signed invoice. The wallet checks who will receive the payment before asking for approval.',
  recover:
    'The gateway received the payment but its reply was lost. Keep the order on hold and recover the same receipt. Never ask for a second payment.',
  hold: 'A competing transaction was reported. Keep the order on hold for manual review. Do not collect again or ship.',
  accepted:
    'The receipt and network checks passed. Verify the signed webhook and read the payment back before releasing the order once.',
  cancelled:
    'The shop cancelled before submission. Release the stock reservation. A browser redirect alone cannot cancel the order.',
  replayed: 'Same event ID. The shop already processed it, so no new order ships.'
}
function snippet(order: Order) {
  return `import { createMerchant } from '@merchant-tools/payments'

const merchant = createMerchant({
  url: process.env.STORE_URL!,
  token: process.env.POS_LOCATION_TOKEN!
})

// Replace this example with your trusted cart.
const { url, payment } = await merchant.createCheckout(${JSON.stringify(order, null, 2)})
// Save payment.id before redirecting to url.`
}
function Playground() {
  const [price, setPrice] = useState('10.80'),
    [currency, unit] = useState('EUR'),
    [ref, reference] = useState('order-1042')
  const [scenario, choose] = useState<Scenario>('paid'),
    [stage, step] = useState<Stage>('draft')
  const [copy, message] = useState(''),
    [start, clock] = useState(0)
  const amount = Math.round(Number(price.replace(',', '.')) * 100)
  const validAmount = /^\d{1,7}([.,]\d{1,2})?$/.test(price) && amount > 0 && amount <= 100000000
  const validRef = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,119}$/.test(ref)
  const draft = stage === 'draft',
    paid = stage === 'accepted' || stage === 'replayed'
  const order: Order = { externalOrderId: ref, locationId: 'web', amount, currency }
  const code = validAmount && validRef ? snippet(order) : ''
  const sat = validAmount ? sats(amount, 5000) : 0
  const status = paid ? 'accepted' : stage === 'cancelled' ? 'cancelled' : 'pending'
  const event: PaymentEvent = {
    version: 1,
    id: 'demo-event-' + status,
    type: `payment.${status}`,
    payment: {
      ...order,
      id: 'demo-payment',
      network: 'test',
      mode: 'hosted',
      status,
      createdAt: start,
      updatedAt: status === 'pending' ? start : start + 5000,
      rate: 5000,
      sats: sat,
      invoice: 'demo-invoice',
      ...(paid && { txid: 'demo-tx', receipt: '[signed receipt omitted]' })
    }
  }
  function restart() {
    step('draft')
    message('')
  }
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      message('Copied')
    } catch {
      message('Select the example and copy it manually.')
    }
  }
  return (
    <>
      <header className="line">
        <div className="brand">
          <img src="/icon.png" alt="" width="34" height="34" /> Merchant Tools
        </div>
        <a href="/dashboard.html">Merchant dashboard</a>
      </header>
      <section className="intro">
        <b className="sub">Developer playground · Simulation</b>
        <h1>Try a BSV checkout</h1>
        <p>Use sample data. Everything runs in this tab without a wallet, credentials or real payments.</p>
      </section>
      <div className="overview">
        <article className="stack">
          <div className="line">
            <h2>Shop order</h2>
            {!draft && <button onClick={restart}>Start over</button>}
          </div>
          <label>
            Order reference
            <input
              disabled={!draft}
              value={ref}
              maxLength={120}
              onChange={e => {
                reference(e.target.value)
                message('')
              }}
              aria-invalid={!validRef}
            />
          </label>
          {!validRef && <small>Start with a letter or digit. Leave out spaces.</small>}
          <label>
            Total in {currency}
            <input
              disabled={!draft}
              inputMode="decimal"
              value={price}
              onChange={e => {
                setPrice(e.target.value)
                message('')
              }}
              aria-invalid={!validAmount}
            />
          </label>
          {!validAmount && <small>Enter 0.01 to 1,000,000 with up to two decimal places.</small>}
          <div className="tools" role="group" aria-label="Currency">
            {['EUR', 'GBP', 'USD'].map(c => (
              <button
                key={c}
                disabled={!draft}
                aria-pressed={currency === c}
                onClick={() => {
                  unit(c)
                  message('')
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="review">
            <strong>{validAmount ? (sat / 1e8).toFixed(8) + ' BSV' : '—'}</strong>
            <small>Example rate of 50 {currency} per BSV</small>
          </div>
          {draft && (
            <>
              <h2>Choose a scenario</h2>
              <div className="tools">
                {(Object.keys(scenarios) as Scenario[]).map(k => (
                  <button key={k} aria-pressed={k === scenario} onClick={() => choose(k)}>
                    {scenarios[k]}
                  </button>
                ))}
              </div>
            </>
          )}
          <div aria-live="polite" className="stack">
            {!draft && (
              <div className="line">
                <b className={'badge ' + status}>{status}</b>
                <strong>Orders released · {paid ? 1 : 0}</strong>
              </div>
            )}
            <p>{hints[stage]}</p>
          </div>
          <div className="tools">
            {draft && (
              <button
                className="primary"
                disabled={!code}
                onClick={() => {
                  clock(Date.now())
                  step('issued')
                }}
              >
                Create checkout
              </button>
            )}
            {stage === 'issued' && (
              <>
                <button
                  className="primary"
                  onClick={() => step(scenario === 'lost' ? 'recover' : scenario === 'conflict' ? 'hold' : 'accepted')}
                >
                  Simulate approval
                </button>
                <button onClick={() => step('cancelled')}>Cancel order</button>
              </>
            )}
            {stage === 'recover' && (
              <button className="primary" onClick={() => step('accepted')}>
                Recover receipt
              </button>
            )}
            {stage === 'accepted' && <button onClick={() => step('replayed')}>Replay event</button>}
          </div>
        </article>
        <article className="stack">
          {!draft && (
            <>
              <h2>Latest webhook</h2>
              <small>Illustrative payload with placeholder IDs. No signatures are generated.</small>
              <pre tabIndex={0}>{JSON.stringify(event, null, 2)}</pre>
            </>
          )}
          <div className="line">
            <h2>Server code</h2>
            <button disabled={!code} onClick={copyCode}>
              Copy TypeScript
            </button>
          </div>
          <small role="status">{copy || 'Keep the location token on the server.'}</small>
          <pre tabIndex={0}>{code || 'Complete the order to see your example.'}</pre>
          <a href="https://github.com/vincemedia/expo-merchant-tools/blob/main/docs/commerce.md">
            Read the setup guide
          </a>
        </article>
      </div>
      <article className="stack">
        <h2>Run it locally</h2>
        <p>
          In the repository, install dependencies, start Docker and run <code>npm run dev:commerce</code>. The local lab
          uses PostgreSQL, a simulated gateway and signed webhooks.
        </p>
      </article>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Playground />)
