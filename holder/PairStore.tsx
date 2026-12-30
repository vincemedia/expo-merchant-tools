import React, { useEffect, useState } from 'react'
import type { Launch, LaunchCommand } from '../server/launch'

const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
export const linked = (s: Launch) =>
  s.route === 'terminal' || s.connections.some(c => c.route === s.route && c.used && c.expires > Date.now())

export function PairStore({
  state,
  busy,
  run,
  next
}: {
  state: Launch
  busy: boolean
  run: (cmd: LaunchCommand) => Promise<boolean>
  next: () => void
}) {
  const [place, edit] = useState('front'),
    [token, show] = useState(''),
    [error, fail] = useState(''),
    [revoke, confirm] = useState('')
  const route = state.route
  const register = route === 'register'
  const valid =
    /^[a-zA-Z0-9-]{1,80}$/.test(place) && !['requests', 'browser', 'menu', 'cart', 'buttons'].includes(place)
  const duplicate = state.connections.some(c => c.location === place)
  useEffect(() => {
    if (!token) return
    const hide = () => show('')
    const timer = setTimeout(hide, 60000)
    document.addEventListener('visibilitychange', hide)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', hide)
    }
  }, [token])
  async function approve() {
    if (!route || route === 'terminal' || !valid || duplicate) return
    fail('')
    try {
      const secret = 'mt1_' + hex(crypto.getRandomValues(new Uint8Array(32)))
      const digest = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret))))
      if (await run({ action: 'pair', digest, location: place, route })) show(secret)
    } catch {
      fail('Use a secure browser on your HTTPS shop address.')
    }
  }
  return (
    <div className="stack">
      <h2>How will you sell?</h2>
      <div className="tools">
        {(
          [
            ['terminal', 'Browser terminal'],
            ['register', 'Existing register'],
            ['checkout', 'Online checkout']
          ] as const
        ).map(([key, title]) => (
          <button
            key={key}
            disabled={busy || !!token}
            aria-pressed={route === key}
            onClick={() => {
              confirm('')
              void run({ action: 'route', route: key })
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {route === 'terminal' && (
        <p>
          Enter an amount and show the payment QR on this device. No connector required. Use the mobile app for baskets,
          stock and shifts.
        </p>
      )}
      {route && route !== 'terminal' && (
        <>
          <p>
            {register
              ? 'The register sends the final amount. Open Integrated checkout on the paired till and use the same location.'
              : 'Your site sends the final amount and opens the returned payment link. Your server checks the order before fulfilment.'}
          </p>
          {!token ? (
            <>
              <label>
                Location ID
                <input
                  maxLength={80}
                  value={place}
                  disabled={busy}
                  onChange={e => edit(e.target.value)}
                  autoCapitalize="none"
                  autoComplete="off"
                />
              </label>
              <small>
                {!valid
                  ? 'Choose a unique name using letters, numbers and hyphens.'
                  : duplicate
                    ? 'Already paired. Revoke below before replacing this credential.'
                    : 'Use a separate location per system. Access lasts 90 days and covers reading orders, creating ' +
                      (register ? 'till orders' : 'payment links') +
                      ' and cancelling unpaid orders here. No refunds or withdrawals.'}
              </small>
              <button disabled={busy || !valid || duplicate} onClick={approve}>
                Approve connection
              </button>
            </>
          ) : (
            <div className="stack review">
              <b>Save this credential now</b>
              <p>
                Only your connector server should have it. It disappears after a minute or when you leave this tab. If
                lost, revoke and replace it.
              </p>
              <pre>
                {location.origin}
                {'\n'}Location · {place}
                {'\n'}Currency · {state.currency}
              </pre>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(token)
                    show('')
                  } catch {
                    fail('Copy the credential manually.')
                  }
                }}
              >
                Copy credential and hide
              </button>
              <details>
                <summary>Show for manual copy</summary>
                <input aria-label="Private credential" readOnly value={token} onFocus={e => e.target.select()} />
              </details>
              <button onClick={() => show('')}>Hide credential</button>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <details>
            <summary>Connect your software</summary>
            <p>
              Set the shop URL to {location.origin}. Save the credential on the server. Have the adapter fetch orders
              for its location, then check the connection below.
            </p>
            <pre>
              GET /api/v1/payments?locationId={valid ? place : 'LOCATION'}
              {'\n'}Authorization: Bearer &lt;server credential&gt;
            </pre>
            <a
              target="_blank"
              rel="noreferrer"
              href={'https://merchant-tools-docs.vercel.app/' + (register ? 'integrations' : 'commerce') + '.html'}
            >
              Adapter instructions
            </a>
            {!register && (
              <p>
                <a target="_blank" rel="noreferrer" href="https://merchant-tools-docs.vercel.app/woocommerce.html">
                  Using WooCommerce?
                </a>{' '}
                Follow the plugin guide for signed notifications and approved return addresses.
              </p>
            )}
          </details>
        </>
      )}
      {state.connections.map(c => (
        <div className="line row" key={c.id}>
          <div>
            <b>
              {c.location} · {c.route}
            </b>
            <small>
              {c.used
                ? 'Last successful request · ' + new Date(c.used).toLocaleString()
                : 'Waiting for the first successful request'}
            </small>
            <small>Expires {new Date(c.expires).toLocaleDateString()}</small>
          </div>
          <button
            disabled={busy || !!token}
            onClick={() => {
              if (revoke !== c.id) confirm(c.id)
              else {
                confirm('')
                void run({ action: 'revoke', id: c.id })
              }
            }}
          >
            {revoke === c.id ? 'Confirm revocation' : 'Revoke'}
          </button>
        </div>
      ))}
      <div className="tools">
        {route && route !== 'terminal' && (
          <button disabled={busy || !!token} onClick={() => run({ action: 'status' })}>
            Check connection
          </button>
        )}
        <button className="primary" disabled={busy || !!token || !linked(state)} onClick={next}>
          Check recovery
        </button>
      </div>
    </div>
  )
}
