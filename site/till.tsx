import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { menu, defaults, empty, totals, money } from '../src/pos/store'
import { sats } from '../src/pos/sats'

const euro = (amount: number) => money(amount, 'EUR')
const samples = [
  'cappuccino',
  'flat-white',
  'espresso',
  'latte',
  'iced-coffee',
  'matcha',
  'mint-tea',
  'orange-juice',
  'croissant',
  'banana-bread',
  'cookie',
  'baguette'
]
function Demo() {
  const web = location.pathname.startsWith('/checkout')
  const [stage, go] = useState<'basket' | 'review' | 'pending' | 'accepted'>(web ? 'review' : 'basket')
  const [cart, fill] = useState<Record<string, number>>(web ? { p0: 2, p1: 1 } : {})
  const [cash, split] = useState(0)
  const lines = menu.filter(i => cart[i.id]).map(i => ({ ...i, qty: cart[i.id] }))
  const { total, tax, subtotal } = totals({ ...empty(), lines }, defaults)
  const due = total - cash
  const accepted = stage === 'accepted',
    basket = stage === 'basket'
  function adjust(id: string, n: number) {
    fill({ ...cart, [id]: Math.min(40, Math.max(0, (cart[id] || 0) + n)) })
    split(0)
  }
  return (
    <>
      <header className="line">
        <div className="brand">
          <img src="/icon.png" alt="" width="34" height="34" /> Merchant Tools
        </div>
        <b className="badge">Simulation · No funds</b>
      </header>
      <section className="line">
        <div>
          <small>Caffeine Corner / {web ? 'Online shop' : 'Counter'}</small>
          <h1>
            {basket
              ? 'What’s the order?'
              : accepted
                ? 'Payment verified'
                : stage === 'pending'
                  ? 'Checking payment'
                  : 'Review payment'}
          </h1>
        </div>
        {basket && <button onClick={() => fill({ p0: 2, p1: 1 })}>Load €10.80 example</button>}
      </section>
      <div className={basket ? 'counter' : 'sale'}>
        {basket && (
          <section aria-label="Products" className="products">
            {menu.map((item, i) => (
              <button key={item.id} disabled={cart[item.id] >= 40} onClick={() => adjust(item.id, 1)}>
                <img alt="" src={'/photos/' + samples[i] + '.jpg'} />
                <strong>{item.name}</strong>
                <small>{euro(item.price)}</small>
              </button>
            ))}
          </section>
        )}
        <article className="stack basket" id="basket" tabIndex={-1}>
          <div className="line">
            <h2>{basket ? 'Basket' : 'Order 1042'}</h2>
            {basket && total > 0 && <button onClick={() => fill({})}>Clear</button>}
          </div>
          {!total && <p>Tap a photo to add an item or load the example sale.</p>}
          {lines.map(i => (
            <div key={i.id} className="line">
              <span>
                {i.qty} × {i.name}
              </span>
              <div className="tools">
                {basket && (
                  <>
                    <button aria-label={'Remove ' + i.name} onClick={() => adjust(i.id, -1)}>
                      −
                    </button>
                    <button disabled={i.qty >= 40} aria-label={'Add ' + i.name} onClick={() => adjust(i.id, 1)}>
                      +
                    </button>
                  </>
                )}
                <b>{euro(i.price * i.qty)}</b>
              </div>
            </div>
          ))}
          <div className="review">
            <div className="line">
              <h2>Total</h2>
              <h2 aria-live="polite">{euro(total)}</h2>
            </div>
            <small>
              {euro(subtotal)} + {euro(tax)} included tax (9%)
            </small>
            {!basket && (
              <>
                {cash > 0 && (
                  <div className="line">
                    <span>Cash</span>
                    {euro(cash)}
                  </div>
                )}
                <div className="line">
                  <b>BSV payment</b>
                  <strong>{euro(due)}</strong>
                </div>
                <small>{(sats(due, 5000) / 1e8).toFixed(8)} BSV · Example rate €50 per BSV</small>
              </>
            )}
          </div>
          {basket ? (
            <button
              disabled={!total}
              className="primary"
              onClick={() => {
                go('review')
                window.scrollTo(0, 0)
              }}
            >
              Checkout · {euro(total)}
            </button>
          ) : stage === 'review' ? (
            <>
              {!web && total > 280 && (
                <button aria-pressed={!!cash} onClick={() => split(cash ? 0 : 280)}>
                  {cash ? 'Remove cash' : 'Split with €2.80 cash'}
                </button>
              )}
              <p>Practise approving a payment. This demo never connects to a wallet.</p>
              <button className="primary" onClick={() => go('pending')}>
                Simulate approval
              </button>
              {!web && <button onClick={() => go('basket')}>Edit basket</button>}
            </>
          ) : stage === 'pending' ? (
            <>
              <p role="status">
                The customer approved. Hold the order until the store verifies the signed receipt and checks the
                transaction on the network.
              </p>
              <button className="primary" onClick={() => go('accepted')}>
                Simulate verification
              </button>
            </>
          ) : (
            <>
              <p role="status">Practice receipt · Accepted. Release order 1042 once.</p>
              <a href="/playground.html">Try losing the payment reply →</a>
              <a href={web ? '/commerce.html' : '/build-your-own.html'}>
                {web ? 'Connect your shop' : 'Build the mobile till'} →
              </a>
              <button
                onClick={() => {
                  split(0)
                  if (!web) fill({})
                  go(web ? 'review' : 'basket')
                }}
              >
                Start over
              </button>
            </>
          )}
        </article>
      </div>
      {basket && (
        <button
          className="jump primary"
          onClick={() => {
            const cart = document.getElementById('basket')!
            cart.focus()
            cart.scrollIntoView({ block: 'start' })
          }}
        >
          Basket · {euro(total)} ↓
        </button>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Demo />)
