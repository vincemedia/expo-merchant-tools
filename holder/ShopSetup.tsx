import React, { useState } from 'react'
import type { connectOwner, Setup, OnlineTill } from './owner'
type Owner = Awaited<ReturnType<typeof connectOwner>>
export function ShopSetup({
  api,
  busy,
  create,
  lock
}: {
  api: Owner
  busy: boolean
  create: (settings: Setup) => void
  lock: () => void
}) {
  const [name, setName] = useState(''),
    [currency, choose] = useState(''),
    [tax, setTax] = useState('0'),
    [included, include] = useState(true),
    [review, show] = useState(false)
  const rate = Number(tax.replace(',', '.'))
  const valid = name.trim() && currency && /^\d{1,3}([.,]\d{1,2})?$/.test(tax) && rate <= 100
  return (
    <article className="welcome stack">
      <div className="line">
        <b className="badge">{api.network}</b>
        <button onClick={lock}>Lock</button>
      </div>
      <small>Step 3 of 7 · Business details</small>
      <h1>{review ? 'Check your shop' : 'Set up your shop'}</h1>
      <p>
        Receiving wallet · {api.owner.slice(0, 8)}…{api.owner.slice(-8)}. Only continue if this is your shop’s wallet.
      </p>
      {review ? (
        <>
          <h2>{name}</h2>
          <p>
            {currency} · {rate}% tax {included ? 'included in prices' : 'added at checkout'}
          </p>
          <p>
            Choose your trading currency carefully. It locks after your first sale. Your wallet will sign the settings.
            No payment is requested.
          </p>
          <div className="tools">
            <button disabled={busy} onClick={() => show(false)}>
              Edit
            </button>
            <button
              className="primary"
              disabled={busy}
              onClick={() => create({ name: name.trim(), currency, tax: Math.round(rate * 100), included })}
            >
              Create shop
            </button>
          </div>
        </>
      ) : (
        <>
          <label>
            Shop name
            <input maxLength={80} value={name} onChange={e => setName(e.target.value)} />
          </label>
          <b>Trading currency</b>
          <div className="tools">
            {['USD', 'GBP', 'EUR', 'CHF', 'CAD', 'AUD'].map(code => (
              <button key={code} aria-pressed={currency === code} onClick={() => choose(code)}>
                {code}
              </button>
            ))}
          </div>
          <label>
            Default tax rate (%)
            <input inputMode="decimal" value={tax} onChange={e => setTax(e.target.value)} />
          </label>
          <div className="tools">
            <button aria-pressed={included} onClick={() => include(true)}>
              Included in prices
            </button>
            <button aria-pressed={!included} onClick={() => include(false)}>
              Add at checkout
            </button>
          </div>
          <p>Your website or register still calculates its own taxes and sends the final amount.</p>
          <button className="primary" disabled={!valid} onClick={() => show(true)}>
            Review settings
          </button>
        </>
      )}
    </article>
  )
}
export function OnlineCheckout({ api, checked }: { api: Owner; checked?: (active: boolean) => void }) {
  const [till, set] = useState<OnlineTill>(),
    [busy, wait] = useState(false),
    [error, fail] = useState(false)
  async function run(method?: 'invite' | 'approve' | 'revoke') {
    wait(true)
    fail(false)
    try {
      const next = await api.online(method, till?.id)
      set(next)
      checked?.(next.state === 'active')
    } catch {
      checked?.(false)
      set(undefined)
      fail(true)
    } finally {
      wait(false)
    }
  }
  return (
    <article className="stack">
      <div className="line">
        <h2>Online checkout</h2>
        <button disabled={busy} onClick={() => run()}>
          {busy ? 'Checking…' : 'Check cashier'}
        </button>
      </div>
      {error && (
        <p role="alert">Check the gateway and the separate checkout key on the server. Then check the cashier again.</p>
      )}
      {till && (
        <>
          <p>
            {till.gateway} · {till.state}
          </p>
          <pre>{till.id}</pre>
          <p>
            Compare the full public key with the online cashier shown by the installer or your operator. An approved
            cashier can issue invoices and submit payments. It cannot withdraw funds.
          </p>
          <div className="tools">
            {till.state === 'active' ? (
              <button disabled={busy} onClick={() => run('revoke')}>
                Revoke online access
              </button>
            ) : (
              <>
                {till.state === 'pending' && (
                  <button className="primary" disabled={busy} onClick={() => run('approve')}>
                    Approve this cashier
                  </button>
                )}
                <button disabled={busy} onClick={() => run('invite')}>
                  {till.state === 'pending' ? 'Renew invitation' : 'Enrol online cashier'}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </article>
  )
}
