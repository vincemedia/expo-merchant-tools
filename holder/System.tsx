import React, { useState, useEffect } from 'react'
import type { connectOwner } from './owner'
type Api = Awaited<ReturnType<typeof connectOwner>>
const when = (ms: number) => (ms ? new Date(ms).toLocaleString() : 'Never')
export function System({ api }: { api: Api }) {
  const [report, set] = useState<Awaited<ReturnType<Api['system']>>>()
  const [busy, working] = useState(false),
    [error, fail] = useState(false)
  const [diagnostic, show] = useState('')
  async function quote() {
    working(true)
    try {
      const r = await api.price()
      show(
        r.error ??
          '1 BSV · ' +
            new Intl.NumberFormat(undefined, { style: 'currency', currency: r.currency }).format(r.rate! / 100) +
            ' · ' +
            r.host +
            ' · observed ' +
            when(r.observed!) +
            ' · valid until ' +
            when(r.expires!)
      )
    } catch {
      show('Unable to check the price. Confirm your owner session.')
    } finally {
      working(false)
    }
  }
  async function check() {
    working(true)
    fail(false)
    try {
      set(await api.system())
    } catch {
      fail(true)
    } finally {
      working(false)
    }
  }
  useEffect(() => {
    void check()
  }, [api])
  return (
    <article>
      <h2>System &amp; integrations</h2>
      <button disabled={busy} onClick={check}>
        {busy ? 'Checking…' : 'Check again'}
      </button>
      {error && <p role="alert">Couldn’t refresh. Check your wallet connection and the shop configuration.</p>}
      {report && (
        <>
          <h3>Background checks · {report.network === 'test' ? 'Testnet' : 'Mainnet'}</h3>
          <p>
            {report.orders.waiting} payments waiting for a receipt · {report.orders.late} overdue
          </p>
          {report.jobs.map(j => (
            <div key={j.task} className="review">
              <strong>{j.task === 'recover' ? 'Payment recovery' : 'Webhook delivery'}</strong>
              <p>Last successful check · {when(j.last)}</p>
              {(j.stale || j.failures > 0) && (
                <p role="alert">Check the worker or scheduler. {j.failures} consecutive failures.</p>
              )}
            </div>
          ))}
          {report.verification && (
            <>
              <h3>Payment verification</h3>
              <p>
                {
                  {
                    network: 'Require a signed receipt and a transaction seen on the network.',
                    multiple: 'Require a signed receipt and a transaction seen by multiple nodes or mined.',
                    dual: 'Require a signed receipt and matching network checks from both broadcasters.'
                  }[report.verification.policy]
                }
              </p>
              <small>
                {report.verification.backup
                  ? 'Two sources configured. Conflicts hold the order.'
                  : 'One broadcaster configured.'}
              </small>
            </>
          )}
          <h3>Exchange rate</h3>
          <p>Check the configured feeds without creating an invoice or charging a wallet.</p>
          <button disabled={busy} onClick={quote}>
            Test current price
          </button>
          <p role="status">{diagnostic}</p>
          <h3>Webhook destinations</h3>
          {report.legacy && <p>Default webhook enabled. See Payments for individual attempts.</p>}
          {!report.legacy && !report.hooks.length && <p>No destinations configured.</p>}
          {report.hooks.map(h => (
            <div className="review" key={h.name}>
              <strong>{h.name}</strong>
              <p>
                {h.locations?.join(', ') || 'Disabled'} · {h.events?.join(', ')}
              </p>
              <p>
                {h.waiting} waiting · {h.failed} failed
              </p>
              {!!h.failed && <p role="alert">Open the order in Payments to inspect delivery and retry.</p>}
            </div>
          ))}
          <h3>Dashboard connections</h3>
          {!report.paired.length && <p>No active connections.</p>}
          {report.paired.map(c => (
            <div key={c.id} className="review">
              <strong>
                {c.location} · {c.route}
              </strong>
              <p>
                Last successful request · {when(c.used || 0)}
                <br />
                Expires {when(c.expires)}
              </p>
            </div>
          ))}
          <p>Open Setup → How you sell to add or revoke a connection.</p>
          <h3>Operator-managed API access</h3>
          {!report.grants.length && <p>No named grants.</p>}
          {report.grants.map(g => (
            <div className="review" key={g.name}>
              <strong>
                {g.name} · {g.location}
              </strong>
              <p>
                {g.permissions.join(', ')} · Last used {when(g.last)}
              </p>
              <p>
                {Date.parse(g.expires) <= Date.now() ? 'Expired' : 'Expires'} {when(Date.parse(g.expires))}
              </p>
            </div>
          ))}
          <p>Ask your host to rotate or remove keys in the shop configuration. Keep secrets off this screen.</p>
        </>
      )}
    </article>
  )
}
