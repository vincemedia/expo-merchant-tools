import React, { useEffect, useRef, useState } from 'react'
import type { Cart, Menu } from '../server/menu'
async function get(order?: Cart) {
  const res = await fetch('/api/v1/menu', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    cache: 'no-store',
    redirect: 'error',
    body: JSON.stringify({ key: location.hash.slice(1), order }),
    signal: AbortSignal.timeout(25000)
  })
  if (!res.ok) throw Error()
  return res.json()
}
export function ShopMenu() {
  const [shop, set] = useState<Menu>(),
    [basket, update] = useState<Record<string, number>>({}),
    [error, fail] = useState(''),
    [busy, wait] = useState(false)
  const draft = useRef<Cart | undefined>(undefined)
  useEffect(() => {
    void get()
      .then(set)
      .catch(() => fail('This menu is unavailable. Check the link with the shop.'))
  }, [])
  if (!shop) return <article role="status">{error || 'Opening the menu…'}</article>
  const money = (n: number) =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency: shop.currency }).format(n / 100)
  const items = shop.items.filter(i => basket[i.id]).map(i => ({ id: i.id, qty: basket[i.id] }))
  const amount = shop.items.reduce((a, i) => a + (basket[i.id] || 0) * i.amount, 0)
  async function pay() {
    wait(true)
    try {
      draft.current ??= { amount, items, attempt: crypto.randomUUID() }
      const url = new URL((await get(draft.current)).url)
      if (url.origin !== location.origin || url.pathname !== '/pay.html') throw Error()
      location.assign(url.href)
    } catch {
      fail('Couldn’t open checkout. Retry the same basket or check with the shop.')
      wait(false)
    }
  }
  return (
    <article>
      <b className="badge">Pay with BSV</b>
      <h1>{shop.name}</h1>
      {!shop.items.length ? (
        <p>No items available today.</p>
      ) : (
        <p>Choose your items. Confirm collection with the shop. Your basket doesn’t reserve stock.</p>
      )}
      {shop.items.map(i => {
        const qty = basket[i.id] || 0
        return (
          <div key={i.id} className="row line">
            <div>
              <strong>
                {i.reference} · {money(i.amount)}
              </strong>
              <p>{i.memo}</p>
            </div>
            <div className="tools">
              <button
                disabled={busy || !qty || !!draft.current}
                aria-label={'Remove ' + i.reference}
                onClick={() => update({ ...basket, [i.id]: qty - 1 })}
              >
                −
              </button>
              <b>{qty}</b>
              <button
                disabled={busy || qty === 10 || (!qty && items.length === 20) || !!draft.current}
                aria-label={'Add ' + i.reference}
                onClick={() => update({ ...basket, [i.id]: qty + 1 })}
              >
                +
              </button>
            </div>
          </div>
        )
      })}
      <p role="alert">{error}</p>
      <button className="primary" disabled={busy || !amount || amount > 100000000} onClick={pay}>
        {busy ? 'Opening checkout…' : error ? 'Retry checkout' : 'Checkout · ' + money(amount)}
      </button>
      {amount > 100000000 && <p>Reduce the basket total to continue.</p>}
      {error && (
        <button
          disabled={busy}
          onClick={() => {
            draft.current = undefined
            fail('')
          }}
        >
          Edit basket
        </button>
      )}
    </article>
  )
}
